export default function PrivateLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-fundo-ecra">
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-linha-normal border-t-acao-principal" />
        <p className="estilo-corpo text-texto-secundario">A carregar...</p>
      </div>
    </div>
  );
}
