"use client";

import { useEffect, useId, useState } from "react";
import { currentUnit } from "@/lib/unit";
import type { BriefOption } from "@/lib/communities/brief-options";
import styles from "./community-brief-check.module.css";

const questions = {
  policy: "If you move an application online, who could lose a way to apply? What would you need to know before dropping the paper form?",
  evidence: "Whose experience might the numbers miss? Look for a source that could help you check an explanation before you rely on it.",
  implementation: "If the change works for some people and leaves others waiting, how will you notice? Who can change the process?",
  engagement: "What can people still change about this decision? Ask how they would like to take part and how you should report back.",
  hcbs: "If a renewal step changes, who might miss a deadline or have a gap in support? Which part of the process could you test first?",
  notice: "If the reminder goes to a shared phone, who can read it safely? Ask which other ways of getting the message need to stay available.",
  leadership: "If staff hear about an opportunity only in a meeting, who misses the invitation? Check how you share the opportunity before drawing conclusions about interest.",
  training: "Which choice in this example rests on an assumption? Find one question you would ask the person before trying that choice at work.",
} as const;

type Props = { task: keyof typeof questions; initialId?: string };

/** The list request never includes the reader’s selection or worksheet data. */
export function CommunityBriefCheck({ task, initialId = "" }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<BriefOption[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState(initialId);
  const choice = items?.find(item => item.id === selected);
  const directory = currentUnit().id === "dsd" ? "/minnesota-communities" : "/library?collection=minnesota-communities";

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function load() {
      try {
        const response = await fetch("/api/community-briefs", { signal, cache: "no-store", referrerPolicy: "no-referrer" });
        if (!response.ok) throw new Error();
        const list: BriefOption[] = await response.json();
        if (!Array.isArray(list)) throw new Error();
        if (!signal.aborted) setItems(list);
      } catch {
        if (!signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [open]);

  return <details className={styles.check} onToggle={event => {
    setItems(null);
    setFailed(false);
    setOpen(event.currentTarget.open);
  }}>
    <summary>What can a community brief help you check?</summary>
    <p>{questions[task]}</p>
    <p id={id}>Links open in a new tab. Close that tab to return to your work here.</p>
    <div role="status">
      {failed ? "We couldn’t check which briefs are available. Try the directory or reopen this section." :
        open && items === null ? "Checking available briefs…" :
        items?.length === 0 ? "No briefs are currently listed." :
        selected && items && !choice ? "That brief is no longer listed. Choose another." : null}
    </div>
    {items && items.length > 0 && <>
      <label htmlFor={id + "-community"}>Choose a community or place</label>
      <select id={id + "-community"} value={choice?.id ?? ""} onChange={event => setSelected(event.target.value)}>
        <option value="">Choose a brief</option>
        {items.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
      {choice && <>
        {choice.defer && <p><strong>For Tribal matters,</strong> start with the Office of Indian Affairs or the DHS office responsible for Tribal relations. Follow the government-to-government process.</p>}
        <a aria-describedby={id} href={choice.href} target="_blank" rel="noopener noreferrer">{choice.title} — brief and sources</a>
      </>}
    </>}
    <a aria-describedby={id} href={directory} target="_blank" rel="noopener noreferrer">Browse Minnesota community briefs</a>
    <p>Read the full brief and check its sources. A fictional example illustrates one situation. Ask the people affected what fits their experience. Verify policy separately and follow any required Tribal consultation process.</p>
    <p><strong>In your plan,</strong> note your decision, why you made it and which source informed it. Who will check the impact, and when? Leave out personal details.</p>
  </details>;
}
