/** 글자 폭을 어림해서 '골' 단어가 자기 진영을 넘지 않게 크기를 정한다. */
export function measureGoal(word: string) {
  let width = 0;
  let lineHeight = 0.92;
  for (const char of word) {
    const code = char.codePointAt(0)!;
    if (/\p{M}/u.test(char)) continue;
    if (code >= 0x3000) {
      width += 1;
      lineHeight = Math.max(lineHeight, 1.06);
    } else if (code >= 0x0600 && code < 0x1100) {
      width += 0.66;
      lineHeight = Math.max(lineHeight, 1.3);
    } else width += char === " " ? 0.2 : 0.43;
  }
  return { width: Math.max(width, 0.8), lineHeight };
}

/** 점수 글꼴의 키릴 문자는 기본이 불가리아식 모양이라, 몽골어도 러시아어처럼 그리게 한다. */
export function shapeLang(lang: string) {
  return lang === "mn" ? "ru" : lang;
}
