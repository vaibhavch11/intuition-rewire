import { Suspense } from "react";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ProfileView from "@/components/profile/ProfileView";

export const metadata: Metadata = pageMetadata({
  title: "Your profile | IntuitionRewire",
  description: "Your progress, streak, bookmarks and notes.",
  path: "/profile",
  noindex: true,
});

/** The signed-in reader's own page. Everything on it comes from their account, so it's drawn in the browser. */
export default function ProfilePage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-gutter-mobile py-space-xl lg:px-gutter-desktop">
      {/* The view reads ?tab= from the URL, which needs a Suspense boundary. */}
      <Suspense fallback={<p className="text-on-surface-variant">Loading…</p>}>
        <ProfileView />
      </Suspense>
    </main>
  );
}
