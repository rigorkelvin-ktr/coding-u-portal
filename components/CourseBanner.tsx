import { LogoMark } from "@/components/Logo";

/** Course artwork: an annotated chart beside the course title. The chart text is fictional. */
export default function CourseBanner({ title, as: Tag = "p" }: { title: string; as?: "h1" | "p" }) {
  return (
    <div className="banner">
      <div className="sheet" aria-hidden="true">
        <b>OPERATIVE REPORT</b>
        <p>Colonoscope advanced to the cecum. Prep was good.</p>
        <p><mark>A 7 mm polyp in the sigmoid colon was removed in one piece by cold snare.</mark> <i>45385</i></p>
        <p>Hemostasis confirmed. Scope withdrawn.</p>
        <p>Pathology: <mark>tubular adenoma, sigmoid colon.</mark> <i>D12.5</i></p>
      </div>
      <div className="disc">
        <LogoMark className="mark" />
        <Tag className="disc-title">{title}</Tag>
        <span>Online course</span>
      </div>
    </div>
  );
}
