export function definitionHead(sentence: string): string | undefined {
  const head = sentence.match(/^([A-Za-z][A-Za-z0-9_+@.\/-]*(?: [A-Za-z][A-Za-z0-9_+@.\/-]*){0,4})(?: \([^)]{1,160}\))? (?:là|dùng|biến|đưa|chia|chọn|tính|giúp|tạo|giới hạn|tạm ngừng|sinh ra|sử dụng|có thể)(?=\s|$|[,;:])/u)?.[1];
  return head?.trim();
}

// Separate new conceptual subjects; retain dependent explanations, examples
// or contrast sentences with their parent idea when that group stays short.
const continuation = /^(?:Nó|Chúng|Đây|Đó|Điều (?:này|đó)|Hai điều kiện này|Hai cơ chế này|Cả hai|Hãy coi|Ví dụ|Trong (?:lập trình|ví dụ|trường hợp này)|Do đó|Vì (?:vậy|thế)|Nghĩa là|Tức là|Nói cách khác|Không phải|Không cần|Học sâu tại|Giữ case|Khác với|Khi đó|Nếu vậy|Nhờ đó|Tuy nhiên|Nhưng)(?=\s|$|[,;:])/iu;

// Track paired punctuation across the entire authored block, rather than
// resetting at a sentence boundary inside a quote or code example.
function protectedBoundaries(text: string): boolean[] {
  const stack: string[] = [];
  const protectedAt: boolean[] = [];
  const pairs: Record<string,string> = {"(":")","[":"]","{":"}","“":"”","‘":"’",'"':'"',"`":"`"};
  const quote = new Set(['"', "”", "’", "`"]);
  for (let i=0;i<text.length;i++) {
    protectedAt[i] = stack.length>0;
    const ch=text[i], close=stack.at(-1);
    if (close && quote.has(close)) {
      if (ch===close && text[i-1]!=="\\") stack.pop();
    } else if (close===ch) stack.pop();
    else if (pairs[ch]) stack.push(pairs[ch]);
  }
  protectedAt[text.length] = stack.length>0;
  return protectedAt;
}
function sentencesOutsideQuotes(block: string): string[] {
  const protection=protectedBoundaries(block);
  const sentences:string[]=[];
  let start=0;
  for (const entry of new Intl.Segmenter("vi",{granularity:"sentence"}).segment(block)) {
    const end=entry.index+entry.segment.length;
    if (!protection[end] || end===block.length) {
      sentences.push(block.slice(start,end)); start=end;
    }
  }
  return sentences;
}
function separatedClauses(sentence: string): string[] {
  const protection=protectedBoundaries(sentence);
  const clauses:string[]=[];
  let start=0;
  for(let i=0;i<sentence.length;i++){
    if(protection[i])continue;
    const ch=sentence[i], next=sentence.slice(i+1).trimStart();
    if((ch===";" || ch===".") && /\s/u.test(sentence[i+1]??"") && next.length>0) {
      const proseSemicolon=ch===";" && !/https?:\/\/\S*$/u.test(sentence.slice(start,i));
      if(proseSemicolon || definitionHead(next) || /^[A-Za-z]+(?:_[A-Za-z0-9]+)+\b/u.test(next)) {
        clauses.push(sentence.slice(start,i+1)); start=i+1;
      }
    }
  }
  clauses.push(sentence.slice(start));
  return clauses.filter(c=>c.trim());
}

export function splitReadingPassage(text: string): string[] {
  // Authoring newlines are hard boundaries. Continuations may join only inside one authored item.
  const result: string[] = [];
  for (const block of text.split(/\r?\n/u)) {
    const sentences = sentencesOutsideQuotes(block);
    const rows: string[] = [];
    for (const sentence of sentences) {
      const clauses = separatedClauses(sentence);
      for (const raw of clauses) {
        const line=raw.trim();
        if (!line) continue;
        const prior=rows.at(-1);
        if (prior && !prior.endsWith(";") && !definitionHead(line) && continuation.test(line) && prior.length+line.length<320) {
          rows[rows.length-1]=prior+" "+line;
        } else rows.push(line);
      }
    }
    result.push(...rows);
  }
  return result;
}

