import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Math Map",
  description: "Mathematics, one page per definition, lemma and theorem, with every proof checked by Lean.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        {children}
        <footer>
          Text licensed under{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">
            CC BY 4.0
          </a>
          . Proofs checked by Lean.
        </footer>
      </body>
    </html>
  );
}
