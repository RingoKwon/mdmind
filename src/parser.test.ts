import { describe, it, expect } from 'vitest';
import { parse } from './parser';

describe('parse', () => {
  it('헤더의 레벨을 인식한다', () => {
    const items = parse('# 제목');
    expect(items[0].level).toBe(1);
  });

  it('헤더의 제목을 추출한다', () => {
    const items = parse('# 제목');
    expect(items[0].content).toBe('제목');
  });

  it('헤더 아래 본문을 body로 저장한다', () => {
    const items = parse('# 제목\n본문입니다');
    expect(items[0].body).toBe('본문입니다');
  });

  it('여러 헤더를 파싱한다', () => {
    const items = parse('# 첫째\n## 둘째\n### 셋째');
    expect(items.length).toBe(3);
    expect(items[0].level).toBe(1);
    expect(items[1].level).toBe(2);
    expect(items[2].level).toBe(3);
  });

  it('헤더 없는 본문은 NO_HEADER로 처리한다', () => {
    const items = parse('헤더 없는 본문\n# 제목');
    expect(items[0].content).toBe('NO_HEADER');
    expect(items[0].level).toBe(0);
    expect(items[0].body).toBe('헤더 없는 본문');
  });

  it('content 안의 #태그를 보존한다', () => {
    const items = parse('# 제목 #태그 #두번째');
    expect(items[0].content).toBe('제목 #태그 #두번째');
  });
});
