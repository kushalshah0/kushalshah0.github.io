import { Files, Search, GitBranch, Bug, FileCode2, ChevronDown } from 'lucide-react';

/*
 * A small code editor: activity bar, explorer, tabs, editor, status bar. The file is
 * upload.ts and the lines come from useDayScript.
 */

const TOKEN = /(\/\/.*$)|('[^']*')|\b(import|from|const|let|export|async|function|for|await|return)\b|\b(\d+)\b|([A-Za-z_]\w*)(?=\()|([A-Za-z_]\w*)|(\s+)|(.)/g;
const CLS = [
  'text-muted-foreground/70 italic',          // comment
  'text-amber-600 dark:text-amber-300',       // string
  'text-violet-600 dark:text-violet-300',     // keyword
  'text-orange-600 dark:text-orange-300',     // number
  'text-sky-600 dark:text-sky-300',           // function call
  'text-foreground/90',                       // identifier
  '',                                         // whitespace
  'text-foreground/50',                       // punctuation
];

const Code = ({ text }) => {
  const out = [];
  let m;
  let i = 0;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(text))) {
    const g = m.slice(1).findIndex(Boolean);
    out.push(<span key={i++} className={CLS[g]}>{m[0]}</span>);
  }
  return out;
};

const ROW = {
  base: '',
  add: 'bg-emerald-500/10',
  del: 'bg-rose-500/10 line-through decoration-rose-400/60 opacity-60',
};
const MARK = { base: ' ', add: '+', del: '−' };

const Line = ({ n, kind = 'base', children }) => (
  <div className={`flex leading-[17px] whitespace-pre ${ROW[kind]}`}>
    <span className="w-7 shrink-0 pr-2 text-right text-muted-foreground/40 select-none">{n}</span>
    <span className={`w-3 shrink-0 select-none ${kind === 'add' ? 'text-emerald-500' : 'text-rose-400'}`}>{MARK[kind]}</span>
    <span className="min-w-0">{children}</span>
  </div>
);

const TREE = [
  { name: 'src', dir: true, depth: 0 },
  { name: 'api.ts', depth: 1 },
  { name: 'upload.ts', depth: 1, active: true },
  { name: 'upload.test.ts', depth: 1 },
  { name: 'package.json', depth: 0 },
];

const CodeWindow = ({ draftRef, lines, typing, className = '', style, ...rest }) => {
  // Where the line being typed goes: after `typing.after`, or at the end.
  const typeAt = typing ? (typing.after ? lines.findIndex((l) => l.key === typing.after) + 1 : lines.length) : -1;
  const rows = [];
  let n = 0;
  lines.forEach((l, i) => {
    if (i === typeAt) rows.push('typing');
    rows.push(l);
  });
  if (typeAt === lines.length) rows.push('typing');

  return (
    <div className={`glass-3d overflow-hidden flex flex-col font-mono text-[11.5px] ${className}`} style={style} {...rest}>
      <div className="shrink-0 flex items-center gap-2 px-4 py-2.5 border-b border-foreground/10">
        <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
        <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
        <span className="w-3 h-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 flex-1 min-w-0 truncate text-center text-[11px] text-muted-foreground tracking-wide select-none">
          upload.ts — televault
        </span>
        <span className="text-[10px] uppercase tracking-[0.18em] text-sky-500">editor</span>
      </div>

      <div className="flex-1 min-h-0 flex">
        {/* Activity bar */}
        <div className="w-9 shrink-0 flex flex-col items-center gap-3 pt-3 border-r border-foreground/10 text-muted-foreground/50">
          <Files size={16} className="text-foreground/80" />
          <Search size={16} />
          <span className="relative">
            <GitBranch size={16} />
            <span className="absolute -top-1 -right-1.5 grid place-items-center w-3 h-3 rounded-full bg-primary text-[7px] text-white font-sans">1</span>
          </span>
          <Bug size={16} />
        </div>

        {/* Explorer */}
        <div className="hidden min-[420px]:block w-[112px] shrink-0 border-r border-foreground/10 pt-2 font-sans text-[11px]">
          <p className="px-3 pb-1.5 text-[9px] uppercase tracking-[0.14em] text-muted-foreground/60">Explorer</p>
          {TREE.map((f) => (
            <p
              key={f.name}
              className={`flex items-center gap-1 py-[3px] pr-2 truncate ${f.active ? 'bg-primary/10 text-foreground' : 'text-muted-foreground'}`}
              style={{ paddingLeft: 10 + f.depth * 10 }}
            >
              {f.dir ? <ChevronDown size={11} /> : <FileCode2 size={11} className="text-sky-500/80 shrink-0" />}
              <span className="truncate">{f.name}</span>
            </p>
          ))}
        </div>

        {/* Editor */}
        <div className="relative flex-1 min-w-0 flex flex-col">
          <div className="flex border-b border-foreground/10 font-sans text-[11px]">
            <span className="flex items-center gap-1.5 px-3 py-1 border-r border-foreground/10 bg-foreground/[0.03] text-foreground">
              <FileCode2 size={11} className="text-sky-500" /> upload.ts
              <span className="w-1.5 h-1.5 rounded-full bg-foreground/50" />
            </span>
            <span className="flex items-center gap-1.5 px-3 py-1 text-muted-foreground/70">
              <FileCode2 size={11} /> upload.test.ts
            </span>
          </div>

          <div className="flex-1 min-h-0 overflow-hidden pt-1.5 pr-2">
            {rows.map((r) => {
              n += 1;
              if (r === 'typing') {
                return (
                  // Keyed per line: a fresh element starts clipped at 0ch. Reusing one would
                  // flash the new line at the previous line's full width, then retype it.
                  <Line key={`typing-${typing.key}`} n={n} kind={typing.after ? 'add' : 'base'}>
                    <span ref={draftRef} className="inline-block align-top overflow-hidden" style={{ width: '0ch' }}>
                      <Code text={typing.text} />
                    </span>
                    <span className="inline-block w-[2px] h-[14px] -mb-[2px] bg-primary animate-pulse" />
                  </Line>
                );
              }
              return (
                <Line key={r.key} n={n} kind={r.kind}>
                  <Code text={r.text} />
                </Line>
              );
            })}
          </div>

          {/* Status bar */}
          <div className="h-5 shrink-0 flex items-center gap-3 px-2 bg-primary/90 text-[9.5px] text-white font-sans">
            <span className="flex items-center gap-1"><GitBranch size={10} /> feat/chunked-uploads</span>
            <span className="opacity-80">TypeScript</span>
            <span className="ml-auto opacity-80">Ln {lines.length + (typing ? 1 : 0)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeWindow;
