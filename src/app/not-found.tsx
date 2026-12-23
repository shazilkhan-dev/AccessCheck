import Link from "next/link";

export default function NotFound() {
  return (
    <>
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="mt-2">
        This page or saved scan does not exist. It may have been deleted.
      </p>
      <p className="mt-4">
        <Link href="/" className="link">
          Scan a page
        </Link>
      </p>
    </>
  );
}
