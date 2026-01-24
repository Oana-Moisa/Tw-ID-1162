import { useNavigate } from "react-router-dom";
import Button from "./Button";

export default function BackButton({ label = "Back", to }) {
  const navigate = useNavigate();

  const goBack = () => {
    if (to) navigate(to);
    else navigate(-1);
  };

  return (
    <Button variant="secondary" onClick={goBack}>
      ← {label}
    </Button>
  );
}
