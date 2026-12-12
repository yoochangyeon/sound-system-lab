// 릴스 상황판 비밀번호를 정한다(사용자가 터미널에서 직접 실행한다. 비밀번호는 화면·파일·대화에 남지 않는다).
// 입력한 비밀번호를 scrypt로 해시해 SSM 파라미터 /studio/password-hash 에 넣는다. Lambda studio-api 는 해시만 읽는다.
// 사용: node video/studio/set-password.mjs   (AWS 프로필 claude-admin)
import { scryptSync, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createInterface } from 'node:readline';

const ask = (q) => new Promise((done) => {
  const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
  rl._writeToOutput = (s) => { if (s.includes(q)) process.stdout.write(s); }; // 입력한 글자를 화면에 찍지 않는다
  rl.question(q, (a) => { rl.close(); process.stdout.write('\n'); done(a); });
});

const pw = await ask('새 비밀번호: ');
if (pw.length < 12) { console.error('12자 이상으로 정하세요.'); process.exit(1); }
if (pw !== await ask('한 번 더: ')) { console.error('두 번 입력한 값이 다릅니다.'); process.exit(1); }

const [N, r, p] = [16384, 8, 1];
const salt = randomBytes(16);
const hash = scryptSync(pw, salt, 32, { N, r, p });
const value = ['scrypt', N, r, p, salt.toString('base64'), hash.toString('base64')].join('$');

execFileSync('aws', ['ssm', 'put-parameter', '--region', 'ap-northeast-2', '--name', '/studio/password-hash',
  '--type', 'String', '--value', value, '--overwrite', '--profile', 'claude-admin'], { stdio: ['ignore', 'ignore', 'inherit'] });
console.log('저장했습니다. 이미 로그인된 기기는 그대로 로그인 상태입니다.');
