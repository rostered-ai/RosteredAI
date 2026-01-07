export function inlineQuillStyles(html: string) {
  if (!html) return html;

  const headerSizes: Record<number, string> = {
    1: '2em',
    2: '1.5em',
    3: '1.17em',
    4: '1em',
    5: '0.83em',
    6: '0.67em',
  };

  for (let i = 1; i <= 6; i++) {
    const size = headerSizes[i];
    const regex = new RegExp(`<h${i}(.*?)>(.*?)<\\/h${i}>`, 'gis');
    html = html.replaceAll(
      regex,
      `<h${i}$1 style="font-size:${size}; margin:0;">$2</h${i}>`,
    );
  }

  return html;
}
