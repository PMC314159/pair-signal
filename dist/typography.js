const segmenter=new Intl.Segmenter('ko',{granularity:'grapheme'});
export function splitLines(value){return String(value).replace(/\r\n?/g,'\n').split('\n')}
export function revealText(value,progress){const letters=Array.from(segmenter.segment(value),s=>s.segment);const count=Math.floor(letters.length*Math.max(0,Math.min(1,progress)));return letters.slice(0,count).join('')}
