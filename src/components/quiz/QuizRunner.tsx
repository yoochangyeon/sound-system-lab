// 퀴즈 한 묶음을 한 문제씩 푼다(디자인 시스템 「불빛」 확인 퀴즈 화면).
// mode: check(레슨 끝 확인), recall(레슨 처음 지난 내용), test(주간·종합 퀴즈. 점수를 남기고 통과 기준을 본다)
import { useEffect, useMemo, useState } from 'react';
import type { Question, SoundFx } from '../../quiz/types';
import { markQuiz } from '../../lib/progress';
import { playSound, stopSound } from './listen';
import './quiz-runner.css';

export interface QuizRunnerProps {
  questions: Question[];
  mode: 'check' | 'recall' | 'test';
  /** 문제 위 작은 머리글(예: 3주 · 3-1 믹서의 한 줄) */
  eyebrow?: string;
  /** 그림 id → SVG(페이지가 넘겨준다) */
  figs?: Record<string, string>;
  /** 레슨 번호 → 주소(틀린 문제의 「다시 보기」 링크) */
  lessonLinks?: Record<string, { href: string; title: string }>;
  /** test: 점수를 남길 키와 통과 기준 */
  storeKey?: string;
  pass?: number;
  /** 종합 퀴즈: 묶음(주차)마다 pickEach개씩 뽑아 섞는다. 주면 questions 대신 쓴다 */
  pools?: Question[][];
  pickEach?: number;
}

function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** 한 문제. 답을 내면 onDone(맞음 여부) */
function Item({ q, figs, onDone, done }: { q: Question; figs?: Record<string, string>; onDone: (right: boolean) => void; done: boolean | null }) {
  const order = useMemo(() => (q.kind === 'choice' ? shuffle(q.options.map((_, i) => i)) : q.kind === 'order' ? shuffle(q.items.map((_, i) => i)) : []), [q]);
  const rights = useMemo(() => (q.kind === 'match' ? shuffle(q.pairs.map((p) => p[1])) : []), [q]);
  const [picked, setPicked] = useState<number | null>(null);
  const [seq, setSeq] = useState<number[]>([]);
  const [match, setMatch] = useState<Record<number, string>>({});
  const [heard, setHeard] = useState<'a' | 'b' | null>(null);
  useEffect(() => () => stopSound(), []);
  const locked = done !== null;
  const fig = q.fig && figs?.[q.fig];
  // 「그림에서 N번」 문제는 답하기 전에 그림 속 한글 이름표를 가린다(이름표가 곧 답이다). 답한 뒤에는 보여 준다
  const pointing = q.hideLabels ?? /\d+번/.test(q.q);
  const figHtml = useMemo(() => (fig && pointing ? fig.replace(/<text([^>]*)>([^<]*[가-힣][^<]*)<\/text>/g, '<text$1 data-ko="">$2</text>') : fig), [fig, pointing]);

  let body;
  if (q.kind === 'choice' || q.kind === 'ox') {
    const opts = q.kind === 'choice' ? order.map((i) => ({ i, text: q.options[i].text, ok: !!q.options[i].correct })) : [true, false].map((v, i) => ({ i, text: v ? 'O 맞습니다' : 'X 아닙니다', ok: v === q.answer }));
    body = (
      <div className="qr-opts">
        {opts.map((o) => {
          const mine = picked === o.i;
          const cls = !locked ? '' : mine ? (o.ok ? ' is-right' : ' is-wrong') : o.ok ? ' is-answer' : ' is-dim';
          return (
            <button key={o.i} type="button" className={`qr-opt${cls}`} disabled={locked} aria-pressed={mine} onClick={() => { setPicked(o.i); onDone(o.ok); }}>
              <span className={`led${locked && (mine || o.ok) ? (o.ok ? ' is-on' : ' is-mute') : ''}`} aria-hidden="true" />
              <span>{o.text}</span>
              {locked && mine && <em>{o.ok ? '정답' : '오답'}</em>}
            </button>
          );
        })}
      </div>
    );
  } else if (q.kind === 'order') {
    const left = order.filter((i) => !seq.includes(i));
    const check = () => onDone(seq.every((v, k) => v === k));
    body = (
      <div className="qr-order">
        <ol className="qr-seq" aria-label="고른 순서">
          {q.items.map((_, k) => {
            const v = seq[k];
            const ok = locked && v === k;
            return (
              <li key={k} className={locked ? (ok ? 'is-right' : 'is-wrong') : v === undefined ? 'is-empty' : ''}>
                <span className="qr-n">{k + 1}</span>
                <span>{v === undefined ? '' : q.items[v]}</span>
                {locked && !ok && <small>맞는 답: {q.items[k]}</small>}
              </li>
            );
          })}
        </ol>
        {!locked && (
          <>
            <div className="qr-pool">
              {left.map((i) => (
                <button key={i} type="button" className="qr-chip" onClick={() => setSeq([...seq, i])}>{q.items[i]}</button>
              ))}
            </div>
            <div className="qr-row">
              <button type="button" className="btn is-grey btn-sm" disabled={!seq.length} onClick={() => setSeq(seq.slice(0, -1))}>하나 빼기</button>
              <button type="button" className="btn btn-sm" disabled={seq.length !== q.items.length} onClick={check}>답 내기</button>
            </div>
          </>
        )}
      </div>
    );
  } else if (q.kind === 'match') {
    const all = q.pairs.every((_, k) => match[k]);
    body = (
      <div className="qr-match">
        {q.pairs.map(([l, r], k) => {
          const ok = match[k] === r;
          return (
            <label key={k} className={`qr-pair${locked ? (ok ? ' is-right' : ' is-wrong') : ''}`}>
              <span className="qr-left">{l}</span>
              <select value={match[k] ?? ''} disabled={locked} onChange={(e) => setMatch({ ...match, [k]: e.target.value })} aria-label={`${l}의 짝`}>
                <option value="">고르세요</option>
                {rights.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
              {locked && !ok && <small>맞는 짝: {r}</small>}
            </label>
          );
        })}
        {!locked && <button type="button" className="btn btn-sm" disabled={!all} onClick={() => onDone(q.pairs.every(([, r], k) => match[k] === r))}>답 내기</button>}
      </div>
    );
  } else {
    const play = (k: 'a' | 'b', fx: SoundFx) => { setHeard(k); void playSound(q.role, fx, () => setHeard((h) => (h === k ? null : h))); };
    body = (
      <div className="qr-listen">
        <div className="qr-row">
          <button type="button" className="btn is-soft" onClick={() => play('a', q.a)} aria-pressed={heard === 'a'}>▶ 소리 A 듣기</button>
          <button type="button" className="btn is-soft" onClick={() => play('b', q.b)} aria-pressed={heard === 'b'}>▶ 소리 B 듣기</button>
        </div>
        <p className="qr-vol">처음에는 볼륨을 낮추고 들으세요.</p>
        <div className="qr-opts">
          {(['a', 'b'] as const).map((k, i) => {
            const ok = k === q.answer;
            const mine = picked === i;
            const cls = !locked ? '' : mine ? (ok ? ' is-right' : ' is-wrong') : ok ? ' is-answer' : ' is-dim';
            return (
              <button key={k} type="button" className={`qr-opt${cls}`} disabled={locked} onClick={() => { stopSound(); setPicked(i); onDone(ok); }}>
                <span className={`led${locked && (mine || ok) ? (ok ? ' is-on' : ' is-mute') : ''}`} aria-hidden="true" />
                <span>소리 {k.toUpperCase()}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <>
      {figHtml && <div className={`fig-art qr-fig${pointing && !locked ? ' is-hide-names' : ''}`} dangerouslySetInnerHTML={{ __html: figHtml }} />}
      <p className="qr-q">{q.q}</p>
      {q.kind === 'order' && !locked && <p className="qr-hint">보기를 순서대로 누르세요.</p>}
      {body}
    </>
  );
}

export default function QuizRunner({ questions, mode, eyebrow, figs, lessonLinks, storeKey, pass, pools, pickEach = 5 }: QuizRunnerProps) {
  const [round, setRound] = useState(0);
  const list = useMemo(() => (pools ? shuffle(pools.flatMap((p) => shuffle(p).slice(0, pickEach))) : questions), [questions, pools, pickEach, round]);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<(boolean | null)[]>(() => list.map(() => null));
  useEffect(() => { setI(0); setResults(list.map(() => null)); }, [list]);
  const q = list[i];
  const done = results[i] ?? null;
  const finished = i >= list.length;
  const score = results.filter(Boolean).length;
  const passed = pass ? score >= pass : score === list.length;

  useEffect(() => {
    if (finished && mode === 'test' && storeKey) markQuiz(storeKey, score, list.length, passed);
  }, [finished]);

  const restart = () => { setRound((r) => r + 1); setI(0); setResults(list.map(() => null)); };

  if (finished) {
    const wrong = list.filter((_, k) => !results[k]);
    const back = [...new Set(wrong.map((w) => w.lesson).filter((x): x is string => !!x && !!lessonLinks?.[x]))];
    return (
      <div className="qr is-end">
        <p className="qr-eyebrow">{eyebrow}</p>
        <p className="qr-score"><span className={`led ${passed ? 'is-on' : 'is-warn'}`} aria-hidden="true" /> {list.length}문제 중 {score}문제</p>
        <p className="qr-endmsg">
          {mode === 'recall'
            ? passed ? '다 맞혔습니다. 아는 내용이면 다음 카드로 넘어갑니다.' : '틀린 문제는 오늘 레슨을 보며 다시 떠올려 봅니다.'
            : mode === 'check'
              ? passed ? '이 레슨의 목표를 확인했습니다.' : '틀린 문제의 까닭을 다시 읽고 한 번 더 풀어 봅니다.'
              : passed ? `통과했습니다(기준 ${pass}문제).` : `기준은 ${pass}문제입니다. 아래 레슨을 다시 보고 다시 풀어 봅니다.`}
        </p>
        {back.length > 0 && (
          <ul className="qr-back">
            {back.map((b) => <li key={b}><a href={lessonLinks![b].href}>{b} {lessonLinks![b].title} 다시 보기 →</a></li>)}
          </ul>
        )}
        <button type="button" className="btn is-soft" onClick={restart}>다시 풀기</button>
      </div>
    );
  }

  return (
    <div className="qr">
      <div className="qr-head">
        <p className="qr-eyebrow">{eyebrow}</p>
        <span className="qr-count">{i + 1} / {list.length}</span>
      </div>
      <div className="segbar" aria-hidden="true">
        {list.map((_, k) => <i key={k} className={k < i ? (results[k] ? 'is-done' : 'is-miss') : k === i ? 'is-now' : ''} />)}
      </div>
      <Item key={`${round}-${i}`} q={q} figs={figs} done={done} onDone={(r) => setResults((rs) => rs.map((x, k) => (k === i ? r : x)))} />
      {done !== null && (
        <div className={`qr-fb ${done ? 'is-right' : 'is-wrong'}`} role="status">
          <strong><span className={`led ${done ? 'is-on' : 'is-mute'}`} aria-hidden="true" /> {done ? '정답입니다' : '다시 봅니다'}</strong>
          <p>{q.explain}</p>
          {!done && q.lesson && lessonLinks?.[q.lesson] && <a href={lessonLinks[q.lesson].href}>{q.lesson} {lessonLinks[q.lesson].title}에서 다시 보기</a>}
        </div>
      )}
      {done !== null && (
        <div className="qr-row qr-next">
          <button type="button" className="btn" onClick={() => setI(i + 1)}>{i + 1 < list.length ? '다음 문제' : '결과 보기'}</button>
        </div>
      )}
    </div>
  );
}
