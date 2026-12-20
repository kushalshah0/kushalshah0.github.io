import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Lock, RotateCw, GitPullRequest, GitMerge, CheckCircle2, ArrowUpRight } from 'lucide-react';
import { projects } from '../../data/portfolioData';
import { PR } from './script';

// The PR is a story, but the project is real: link its actual repo.
const REPO = projects.find((p) => p.title.startsWith('TeleVault'))?.githubUrl;

/*
 * The browser on the pull request page. useDayScript reveals the timeline one step at
 * a time (checks → comment → reply → approval); after the merge the badge turns purple.
 */

const Item = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    className={`rounded-lg border border-foreground/10 bg-background/50 px-2.5 py-1.5 ${className}`}
  >
    {children}
  </motion.div>
);

const Comment = ({ who, text, mine }) => (
  <Item className="flex items-center gap-2">
    <span className={`shrink-0 grid place-items-center w-5 h-5 rounded-full text-[8px] font-semibold text-white ${mine ? 'bg-emerald-500' : 'bg-sky-500'}`}>
      {who.slice(0, 2).toUpperCase()}
    </span>
    <p className="min-w-0 truncate text-[11px] leading-5 text-foreground/85">
      <span className="font-medium text-foreground">{who}</span> {text}
    </p>
  </Item>
);

const BrowserWindow = ({ review, merged, className = '', style, ...rest }) => (
  <div className={`glass-3d overflow-hidden flex flex-col font-sans ${className}`} style={style} {...rest}>
    <div className="shrink-0 flex items-center gap-2 px-4 py-2 border-b border-foreground/10">
      <span className="w-3 h-3 rounded-full bg-[#ff5f57]" />
      <span className="w-3 h-3 rounded-full bg-[#febc2e]" />
      <span className="w-3 h-3 rounded-full bg-[#28c840]" />
      <span className="ml-2 flex items-center gap-1 text-muted-foreground/60">
        <ChevronLeft size={14} /><ChevronRight size={14} />
      </span>
      <span className="mx-auto flex min-w-0 items-center gap-1.5 rounded-md bg-foreground/[0.06] px-3 py-1 text-[10.5px] text-muted-foreground">
        <Lock size={10} className="shrink-0" />
        <span className="truncate">{PR.url}</span>
      </span>
      <RotateCw size={12} className="text-muted-foreground/60" />
    </div>

    <div className="flex-1 min-h-0 overflow-hidden px-4 pt-3 pb-3">
      <div className="flex items-start gap-2">
        <p className="text-[14px] leading-tight text-foreground">
          {PR.title} <span className="text-muted-foreground">#{PR.number}</span>
        </p>
        {REPO && (
          <a
            href={REPO}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={rest['aria-hidden'] ? -1 : undefined}
            className="ml-auto shrink-0 flex items-center gap-0.5 rounded-md border border-foreground/15 px-1.5 py-0.5 text-[10px] text-foreground/80 hover:bg-foreground/[0.06]"
          >
            TeleVault on GitHub <ArrowUpRight size={10} />
          </a>
        )}
      </div>
      <div className="mt-1.5 flex items-center gap-2 text-[10.5px] text-muted-foreground">
        <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-white transition-colors duration-500 ${merged ? 'bg-violet-500' : 'bg-emerald-500'}`}>
          {merged ? <GitMerge size={11} /> : <GitPullRequest size={11} />}
          {merged ? 'Merged' : 'Open'}
        </span>
        <span className="truncate">
          kushalshah0 {merged ? 'merged' : 'wants to merge'} 2 commits into <code className="text-primary">main</code>
        </span>
      </div>

      <div className="mt-2.5 flex gap-4 border-b border-foreground/10 text-[10.5px] text-muted-foreground">
        <span className="-mb-px border-b-2 border-primary pb-1 text-foreground">Conversation</span>
        <span className="pb-1">Commits 2</span>
        <span className="pb-1">Checks 3</span>
        <span className="pb-1">Files 1</span>
      </div>

      <div className="mt-2.5 space-y-1.5">
        {review >= 1 && (
          <Item className="flex items-center gap-2 text-[11px] text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 size={13} /> All checks passed <span className="text-muted-foreground">{PR.checks}</span>
          </Item>
        )}
        {review >= 2 && <Comment {...PR.comment} />}
        {review >= 3 && <Comment {...PR.reply} mine />}
        {review >= 4 && (
          <Item className="flex items-center gap-2 text-[11px] text-foreground/85">
            <CheckCircle2 size={13} className="text-emerald-500" />
            <span><span className="font-medium text-foreground">Backend</span> approved these changes</span>
          </Item>
        )}
      </div>
    </div>
  </div>
);

export default BrowserWindow;
