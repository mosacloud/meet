import { useEffect, useRef } from 'react'
import { css } from '@/styled-system/css'
import { useUser } from '@/features/auth/api/useUser'
import { authUrl } from '@/features/auth/utils/authUrl'
import { navigateTo } from '@/navigation/navigateTo'
import { Spinner } from '@/primitives/Spinner'
import { reportError } from '@/features/analytics/telemetry'
import { generateRoomId, useCreateRoom } from '..'

const NewRoom = () => {
  const { isLoggedIn } = useUser({ fetchUserOptions: { attemptSilent: false } })
  const { mutateAsync: createRoom } = useCreateRoom()
  const started = useRef(false)

  useEffect(() => {
    if (isLoggedIn === false) {
      window.location.replace(authUrl({}))
      return
    }
    if (!isLoggedIn || started.current) return
    started.current = true
    createRoom({ slug: generateRoomId() })
      .then((data) =>
        navigateTo('room', data.slug, {
          replace: true,
          state: { create: true },
        })
      )
      .catch((error) => {
        reportError('generic_failure', error, {
          context: 'Failed to create meeting room:',
        })
        navigateTo('home', undefined, { replace: true })
      })
  }, [isLoggedIn, createRoom])

  return (
    <div
      className={css({
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        width: '100%',
      })}
    >
      <Spinner />
    </div>
  )
}

export default NewRoom
