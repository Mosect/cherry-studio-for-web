import { AgentApiClient } from '@renderer/api/agent'
import { useMemo } from 'react'

import { useSettings } from '../useSettings'

export const useAgentClient = () => {
  const { apiServer } = useSettings()
  const { apiKey } = apiServer
  return useMemo(
    () =>
      new AgentApiClient({
        baseURL: '',
        headers: {
          Authorization: `Bearer ${apiKey}`
        }
      }),
    [apiKey]
  )
}
