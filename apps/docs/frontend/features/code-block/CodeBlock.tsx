import './CodeBlock.css';
import './CodeBlock.syntax.css';
import '../../shared/styles/site';
import { CodeBlockFrame } from './CodeBlockFrame';
import type { CodeBlockProps } from './CodeBlock.types.ts';
import { highlightCode } from './highlightCode';

/** 독스의 문법 강조는 서버에서 처리해 브라우저에서 다시 분석하지 않아요. */
export function CodeBlock({ code, language = 'tsx', ...props }: CodeBlockProps) {
  return <CodeBlockFrame {...props} code={code} language={language} lines={highlightCode(code, language)} />;
}
