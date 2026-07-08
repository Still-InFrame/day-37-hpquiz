import Quiz from "@/components/Quiz";

export default function Home() {
  return (
    <>
      <Quiz />
      <footer className="pb-6 text-center text-xs text-muted/70">
        Data from the free{" "}
        <a
          href="https://hp-api.onrender.com"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-dotted underline-offset-2 hover:text-gold-soft"
        >
          HP-API
        </a>
        . A fan project — not affiliated with Warner Bros. or J.K. Rowling.
      </footer>
    </>
  );
}
