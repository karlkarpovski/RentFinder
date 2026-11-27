import type { Metadata } from "next";
import "./site.css";

export const metadata: Metadata = {
  title: "RentFinder | Student rooms in Đà Nẵng",
  description: "Browse sample student rentals around Đà Nẵng universities.",
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip" href="#main">Skip to content</a>{children}</body></html>;
}
