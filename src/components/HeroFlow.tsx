import type { CSSProperties, ReactNode } from "react";
import type { NodeKind } from "@/lib/site";
import { ClockIcon, FilmIcon, SendIcon, SparkIcon } from "./Icons";

function FlowNode({
  kind,
  tag,
  title,
  icon,
  step,
}: {
  kind: NodeKind;
  tag: string;
  title: string;
  icon: ReactNode;
  step: number;
}) {
  return (
    <li className={`flow-node node-${kind}`} style={{ "--step": step } as CSSProperties}>
      <span className="port port-in" aria-hidden />
      <span className="node-tag">
        <span className="node-glyph">{icon}</span>
        {tag}
      </span>
      <span className="node-title">{title}</span>
      <span className="port port-out" aria-hidden />
    </li>
  );
}

function Wire({ step }: { step: number }) {
  return (
    <li className="flow-wire" aria-hidden style={{ "--step": step } as CSSProperties}>
      <span className="packet" />
    </li>
  );
}

const outputs = ["Facebook", "Instagram", "YouTube", "X (Twitter)"];

export function HeroFlow() {
  return (
    <figure className="flow" aria-labelledby="flow-caption">
      <ol className="flow-track">
        <FlowNode kind="trigger" step={0} tag="Schedule" title="Every day at 9:00" icon={<ClockIcon />} />
        <Wire step={0} />
        <FlowNode
          kind="ai"
          step={1}
          tag="Claude Code"
          title="Writes the post and adapts it for each platform"
          icon={<SparkIcon />}
        />
        <Wire step={1} />
        <FlowNode kind="action" step={2} tag="Blotato" title="Generates the video" icon={<FilmIcon />} />
        <Wire step={2} />
        <li className="flow-outputs">
          <span className="port port-in" aria-hidden />
          <span className="node-tag">
            <span className="node-glyph">
              <SendIcon />
            </span>
            Publish
          </span>
          <ul>
            {outputs.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </li>
      </ol>
      <figcaption id="flow-caption">
        <span className="caption-dot" aria-hidden />
        From our work: social media posting that runs itself every morning.{" "}
        <a href="#social-autopost">See the project</a>
      </figcaption>
    </figure>
  );
}
