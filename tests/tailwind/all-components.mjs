import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'vite';
import { chromium, webkit, expect } from '@playwright/test';
import { candidate, consumerFixture, root, work, json } from './fixtures.mjs';
import { galleryCss, gallerySource, galleryInteractions, checkGalleryUtilities, styleSnapshot } from '../browser/component-gallery.mjs';

const packed = await candidate();
const index = JSON.parse(await readFile(join(root,'.artifacts/registry/registry.json'),'utf8'));
const items = index.items.filter(item => item.kind === 'component');
const source = gallerySource(items);
const reports = [];
const baselines = new Map();
const versions = ['3.4.19','4.0.17','4.3.5'];
const requested = process.argv.find(arg => arg.startsWith('--version='))?.split('=')[1];

async function freePort() {
  const socket = createServer();await new Promise(resolve => socket.listen(0,'127.0.0.1',resolve));
  const port=socket.address().port;await new Promise(resolve => socket.close(resolve));return port;
}

async function check(fixture, baseline = false) {
  const port=await freePort();
  const server=spawn(process.execPath, fixture.framework==='vite'?[join(root,'node_modules/vite/bin/vite.js'),'preview',fixture.directory,'--host','127.0.0.1','--port',String(port),'--strictPort']:[join(root,'node_modules/next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(port)],{cwd:fixture.directory,stdio:'pipe'});
  let logs='';server.stdout.on('data',value=>{logs+=value;});server.stderr.on('data',value=>{logs+=value;});
  try {
    const url=`http://127.0.0.1:${port}`;
    let ready=false;
    for(let attempt=0;attempt<100;attempt++){
      assert.equal(server.exitCode,null,logs);
      try{if((await fetch(url)).ok){ready=true;break;}}catch{/* 서버 준비만 기다려요. */}
      await new Promise(resolve=>setTimeout(resolve,100));
    }
    assert.ok(ready,logs);
    for(const [name,engine] of Object.entries({chrome:chromium,webkit})){
      const browser=await engine.launch(name==='chrome'?{channel:'chrome'}:{});
      try {
        const page=await browser.newPage({viewport:{width:1024,height:800},reducedMotion:'reduce'});
        const errors=[];page.on('pageerror',error=>errors.push(error.message));
        page.on('console',message=>{if(message.type()==='error')errors.push(`${message.text()} ${message.location().url}`);});
        await page.goto(url,{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
        await expect(page.locator('[data-component]')).toHaveCount(items.length);
        const snapshot=await styleSnapshot(page);
        const modal=page.locator('[data-component="modal"]');
        await modal.getByRole('button',{name:'Gallery modal',exact:true}).click();
        await expect(page.getByRole('dialog')).toBeVisible();
        // 열기 버튼이 있던 좌표가 새 Modal 버튼과 겹쳐 Hover 상태를 비교하지 않게 해요.
        await page.mouse.move(0,0);
        await expect(page.getByRole('dialog').getByRole('button',{name:'완료',exact:true})).toHaveCSS('background-color','rgb(53, 132, 251)');
        snapshot.modal=(await styleSnapshot(page)).modal;
        await page.keyboard.press('Escape');
        const key=`${fixture.version}-${name}`;
        if(baseline) baselines.set(key,snapshot);
        else {
          const original=baselines.get(key);assert.ok(original);
          const differences=items.filter(item=>JSON.stringify(original[item.id])!==JSON.stringify(snapshot[item.id])).map(item=>({id:item.id,before:original[item.id],after:snapshot[item.id]}));
          await writeFile(join(work,`all-${fixture.framework}-${fixture.version}-${name}-styles.json`),json({differences,snapshot}));
          assert.equal(differences.length,0,`Tailwind 없는 기준과 ELI 선언 계산값이 달라요: ${differences.map(item=>item.id).join(', ')}`);
          for(const item of items) assert.ok(snapshot[item.id].length>0,`${item.id}가 실제 렌더링되어야 해요.`);
          const interactions=await galleryInteractions(page);
          await checkGalleryUtilities(page);
          interactions.push('all-className-overrides');
          await page.setViewportSize({width:375,height:700});
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'모바일 페이지 넘침');
          await page.screenshot({path:join(work,`all-${fixture.framework}-${fixture.version}-${name}.png`),fullPage:true});
          assert.deepEqual(errors,[]);
          const row={framework:fixture.framework,tailwind:fixture.version,browser:name,browserVersion:browser.version(),components:items.map(item=>item.id),nativeStyleDifferences:0,interactions,mobileOverflow:false};reports.push(row);console.log(json({...row,components:row.components.length}));
        }
      } finally {await browser.close();}
    }
  } finally {server.kill('SIGTERM');}
}

for(const version of versions.filter(version=>!requested||version===requested)){
  for(const framework of ['vite','next']){
    const fixture=await consumerFixture(`all-${framework}-${version}`,framework,version,packed);
    // 설치 기록을 꾸미지 않고 기본 CLI의 전체 설치가 사용하는 파일을 확인해요.
    await rm(join(fixture.directory,'.eli'),{recursive:true,force:true});
    await rm(join(fixture.directory,'src/components/ui'),{recursive:true,force:true});
    for(const args of [['init','--registry',join(root,'.artifacts/registry')],['add','--all']])execFileSync(process.execPath,[join(root,'packages/cli/dist/cli.mjs'),...args,'--cwd',fixture.directory,'--json'],{stdio:'pipe'});
    await writeFile(join(fixture.directory,'src/gallery.tsx'),source);
    const globals=join(fixture.directory,'src/global.css');
    await writeFile(globals,(await readFile(globals,'utf8'))+galleryCss);
    if(framework==='vite')await writeFile(join(fixture.directory,'src/main.tsx'),'import "./global.css";import {createRoot} from "react-dom/client";import {Gallery} from "./gallery";createRoot(document.getElementById("root")!).render(<Gallery/>);\n');
    else await writeFile(join(fixture.directory,'src/app/page.tsx'),'import {Gallery} from "../gallery";export default function Page(){return <Gallery/>;}\n');
    // 빈 검수 앱의 favicon 누락을 UI의 런타임 오류로 혼동하지 않게 해요.
    if(framework==='vite')await writeFile(join(fixture.directory,'index.html'),'<html lang="ko"><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>');
    else await writeFile(join(fixture.directory,'src/app/layout.tsx'),'import "../global.css";export const metadata={icons:{icon:"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"}};export default function Layout({children}:{children:React.ReactNode}){return <html lang="ko"><body>{children}</body></html>;}\n');
    const runBuild=async()=>{
      execFileSync(process.execPath,[join(root,'node_modules/typescript/bin/tsc'),'-p',join(fixture.directory,'tsconfig.json')],{stdio:'inherit'});
      if(framework==='vite')await build({root:fixture.directory,configFile:false,logLevel:'error'});
      else execFileSync(process.execPath,[join(root,'node_modules/next/dist/bin/next'),'build'],{cwd:fixture.directory,env:{...process.env,NEXT_TELEMETRY_DISABLED:'1'},stdio:'inherit',timeout:180_000});
    };
    if(framework==='vite'){
      const tailwindCss=await readFile(globals,'utf8');
      await writeFile(globals,galleryCss);await runBuild();await check(fixture,true);await writeFile(globals,tailwindCss);
    }
    const setup=JSON.parse(execFileSync(process.execPath,[packed.cli,'setup','--cwd',fixture.directory,'--json'],{encoding:'utf8'}));assert.equal(setup.state,'ready');
    await runBuild();await check(fixture);
  }
}
await writeFile(join(work,'all-components-report.json'),json({candidateSha256:packed.sha256,contentVersion:index.version,items:items.map(item=>item.id),reports}));
