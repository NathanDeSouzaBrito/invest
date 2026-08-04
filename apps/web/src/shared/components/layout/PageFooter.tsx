export function PageFooter() {
  return (
    <footer className="page-footer">
      <span>© {new Date().getFullYear()} allu invest</span>
      <span className="footer-separator" aria-hidden="true">
        •
      </span>
      <span>Suas informações são tratadas com segurança.</span>
    </footer>
  )
}
