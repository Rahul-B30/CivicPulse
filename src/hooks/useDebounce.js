import { useEffect, useState } from 'react'

function useDebounce(value, delay) {
  let [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    let timeoutId = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timeoutId)
    }
  }, [value, delay])

  return debouncedValue
}

export { useDebounce }
export default useDebounce
