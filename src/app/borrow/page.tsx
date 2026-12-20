import Borrow from "@/components/Borrow";
import { loadCatalogue } from "@/lib/catalogue";

export default function BorrowPage() {
  return <Borrow books={loadCatalogue()} />;
}
