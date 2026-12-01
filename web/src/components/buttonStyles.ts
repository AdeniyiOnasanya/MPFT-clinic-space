// Classes shared by Button and ButtonLink, so both look the same.
export type ButtonVariant = 'primary' | 'danger' | 'danger-outline'

export const buttonBase =
  'inline-block cursor-pointer rounded px-4 py-2.5 text-center font-bold no-underline ' +
  'min-h-11 disabled:cursor-not-allowed disabled:opacity-60'

export const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'bg-nhs-green text-white shadow-[0_4px_0_#00401e] hover:bg-nhs-green-dark hover:text-white',
  danger: 'bg-nhs-red text-white shadow-[0_4px_0_#6b140e] hover:bg-[#b5211a] hover:text-white',
  'danger-outline':
    'bg-white text-nhs-red border-2 border-nhs-red hover:bg-[#fbeceb] hover:text-nhs-red',
}