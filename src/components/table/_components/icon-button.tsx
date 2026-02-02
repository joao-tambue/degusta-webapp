// Componente de botão
export function IconButton({ title, Icon, danger, onClick }: { title: string; Icon: React.ComponentType<{ size?: number }>; danger?: boolean; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`w-8 h-8 rounded flex items-center justify-center border ${
        danger
          ? "border-red-100 text-red-600 hover:bg-red-50"
          : "border-gray-100 text-gray-600 hover:bg-gray-50"
      }`}
    >
      <Icon size={14} />
    </button>
  )
}