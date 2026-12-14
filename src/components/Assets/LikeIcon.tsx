const LikeIcon = ({ selected }: { selected: boolean }) => {
  return (
    <svg 
      width="30px" 
      height="30px" 
      viewBox="0 0 24 24" 
      xmlns="http://www.w3.org/2000/svg"
      className={`transition-all duration-1000 ease-in-out ${selected ? 'text-red-500' : 'text-gray-400'}`}
      style={{
        fill: selected ? 'currentColor' : 'none',
        transition: 'fill 1s ease-in-out, stroke 1s ease-in-out',
      }}
    >
      <path 
        d="M7 3C4.23858 3 2 5.21619 2 7.95C2 10.157 2.87466 15.3947 11.4875 20.6903C11.7994 20.8821 12.2006 20.8821 12.5125 20.6903C21.1253 15.3947 22 10.157 22 7.95C22 5.21619 19.7614 3 17 3C14.2386 3 12 6 12 6C12 6 9.76142 3 7 3Z" 
        stroke="currentColor" 
        strokeWidth="2" 
        strokeLinecap="round" 
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default LikeIcon