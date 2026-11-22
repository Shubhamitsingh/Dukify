import { useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

/** Legacy deep-link: /suppliers/:id → list + centered detail popup. */
export function WholesalerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) navigate(`/suppliers?record=${encodeURIComponent(id)}`, { replace: true });
    else navigate("/suppliers", { replace: true });
  }, [id, navigate]);

  return (
    <section className="space-y-3 p-4">
      <p className="text-sm text-[#64748B]">Opening wholesaler…</p>
      <Link className="text-sm font-semibold text-[#001E55] underline" to="/suppliers">
        Back to wholesalers
      </Link>
    </section>
  );
}
