import { expect } from '@playwright/test';

export const formSource = `
import { useState } from 'react';
import { Button } from './components/ui/button';
import { Checkbox } from './components/ui/checkbox';
import { Radio } from './components/ui/radio';
import { TextArea } from './components/ui/textarea';
import { TextField } from './components/ui/text-field';

export function ConsumerForm() {
  const [submissions, setSubmissions] = useState(0);
  const [result, setResult] = useState('');
  return <section className="consumer-form" aria-labelledby="form-title">
    <h2 id="form-title">프로필 저장</h2>
    <form onSubmit={event => {
      event.preventDefault();
      setSubmissions(count => count + 1);
      setResult(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
    }} onReset={() => setResult('')}>
      <TextField label="이메일" name="email" type="email" required defaultValue="initial@example.com" />
      <TextField label="수정 불가" name="readOnly" defaultValue="유지" readOnly />
      <TextField label="제출 제외" name="disabled" defaultValue="제외" state="disabled" />
      <TextArea label="소개" name="bio" defaultValue="기본 소개" />
      <fieldset>
        <legend>연락 방법</legend>
        <label><Radio name="channel" value="email" defaultChecked /> 이메일</label>
        <label><Radio name="channel" value="phone" /> 전화</label>
      </fieldset>
      <label><Checkbox name="consent" value="yes" required /> 약관 동의</label>
      <div className="form-actions">
        <Button label="저장" icon={null} type="submit" />
        <Button label="초기화" icon={null} type="reset" color="neutral" />
      </div>
      <p>제출 횟수 <output aria-label="제출 횟수">{submissions}</output></p>
      <output aria-label="저장 결과" className="form-result">{result}</output>
    </form>
  </section>;
}`;

export async function checkConsumerForm(page, { touch }) {
  const form = page.getByRole('region', { name: '프로필 저장' });
  const email = form.getByRole('textbox', { name: '이메일', exact: true });
  const intro = form.getByRole('textbox', { name: '소개' });
  const consent = form.getByRole('checkbox', { name: '약관 동의' });
  const phone = form.getByRole('radio', { name: '전화' });
  const submit = form.getByRole('button', { name: '저장', exact: true });
  const count = form.getByLabel('제출 횟수');
  const activate = locator => touch ? locator.tap() : locator.click();

  await activate(consent);
  await email.fill('invalid-email');
  await activate(submit);
  await expect(count).toHaveText('0');
  await expect(form.locator('input:invalid')).toHaveAttribute('name', 'email');

  await activate(form.getByRole('button', { name: '입력 내용 지우기' }).first());
  await expect(email).toHaveValue('');
  await expect(email).toBeFocused();
  await expect(count).toHaveText('0');
  await expect(form.getByRole('button', { name: '입력 내용 지우기' }).nth(1)).toBeDisabled();
  await expect(form.getByRole('textbox', { name: '제출 제외' })).toBeDisabled();
  await email.fill('eli@example.com');
  await intro.fill('첫 줄\n둘째 줄');
  await activate(phone);
  await activate(consent);
  await activate(submit);
  await expect(count).toHaveText('0');
  await expect(form.locator('input:invalid')).toHaveAttribute('name', 'consent');
  await activate(consent);

  if (touch) await activate(submit);
  else await email.press('Enter');
  await expect(count).toHaveText('1');
  await expect(form.getByLabel('저장 결과')).toHaveText(JSON.stringify({
    email: 'eli@example.com', readOnly: '유지', bio: '첫 줄\n둘째 줄', channel: 'phone', consent: 'yes',
  }));

  await activate(form.getByRole('button', { name: '초기화' }));
  await expect(email).toHaveValue('initial@example.com');
  await expect(intro).toHaveValue('기본 소개');
  await expect(consent).not.toBeChecked();
  await expect(form.getByRole('radio', { name: '이메일', exact: true })).toBeChecked();
  await expect(form.getByLabel('저장 결과')).toBeEmpty();
  await expect(count).toHaveText('1');
}
