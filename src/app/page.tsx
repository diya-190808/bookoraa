import Home from "@/components/Home";
import { loadCatalogue } from "@/lib/catalogue";

export default function Page() {
  return <Home books={loadCatalogue()} />;
}
