interface SuvaiAvatarProps {
  className: string
}

export function SuvaiAvatar({ className }: SuvaiAvatarProps) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center bg-[#FFA400]/20 text-[#005B9A] font-black tracking-tighter ${className}`}
    >
      Suvai
    </span>
  )
}
