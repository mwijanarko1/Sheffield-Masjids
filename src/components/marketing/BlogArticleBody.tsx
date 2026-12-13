"use client";

import { useRef, useState, type MouseEvent } from "react";
import type { PublishedArticle } from "@/lib/articles";
import { RequestMosqueDialog } from "./RequestMosqueButton";
import styles from "./pages.module.css";

export default function BlogArticleBody({ content }: { content: PublishedArticle["content"] }) {
  const [requestOpen, setRequestOpen] = useState(false);
  const requestLink = useRef<HTMLAnchorElement | null>(null);

  function openRequest(event: MouseEvent<HTMLDivElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    if (!(event.target instanceof Element)) return;

    const link = event.target.closest<HTMLAnchorElement>('a[href="/#request-a-mosque"]');
    if (!link) return;

    event.preventDefault();
    requestLink.current = link;
    setRequestOpen(true);
  }

  function restoreFocus(event: Event) {
    if (!requestLink.current?.isConnected) return;
    event.preventDefault();
    requestLink.current.focus();
  }

  const bodyProps = { className: `${styles.body} ${styles.blogBody}`, onClickCapture: openRequest };
  return (
    <>
      {"html" in content ? (
        <div {...bodyProps} dangerouslySetInnerHTML={{ __html: content.html }} />
      ) : (
        <div {...bodyProps}>{content.node}</div>
      )}
      <RequestMosqueDialog open={requestOpen} onOpenChange={setRequestOpen} onCloseAutoFocus={restoreFocus} />
    </>
  );
}
