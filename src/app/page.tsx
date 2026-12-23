import ScanForm from "@/components/ScanForm";

export default function Home() {
  return (
    <>
      <h1 className="text-3xl font-bold">Scan a web page</h1>
      <p className="mt-2">
        AccessCheck opens the page in a real browser and looks for common
        accessibility problems. Automatic checks find only some problems, so a
        person still needs to test the page.
      </p>
      <ScanForm />
    </>
  );
}
