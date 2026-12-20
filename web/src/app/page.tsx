import { Importer } from "./importer";
import { PageHeader } from "./page-header";

export default function Page() {
  return (
    <main>
      <PageHeader eyebrow="Import" title={<>Add a recipe <em>from a photo</em></>}>
        Photograph a cookbook page. Claude reads it, flags anything it&apos;s unsure about, and you confirm before it&apos;s saved.
      </PageHeader>
      <Importer />
    </main>
  );
}
