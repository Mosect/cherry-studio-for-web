/* eslint-disable */
// @ts-nocheck
// Web version - minimal route tree: only /app/agents

import { createFileRoute, redirect } from '@tanstack/react-router'
import { Route as rootRouteImport } from '@renderer/routes/__root'
import { Route as AppRouteImport } from '@renderer/routes/app'
import { Route as AppAgentsRouteImport } from '@renderer/routes/app/agents'

// Redirect / -> /app/agents
const IndexRouteImport = createFileRoute('/')({
  beforeLoad: () => {
    throw redirect({ to: '/app/agents' })
  }
})

// Redirect /home -> /app/agents (compat with default tab URL)
const HomeRouteImport = createFileRoute('/home')({
  beforeLoad: () => {
    throw redirect({ to: '/app/agents' })
  }
})

const AppRoute = AppRouteImport.update({
  id: '/app',
  path: '/app',
  getParentRoute: () => rootRouteImport
} as any)

const AppAgentsRoute = AppAgentsRouteImport.update({
  id: '/agents',
  path: '/agents',
  getParentRoute: () => AppRoute
} as any)

const IndexRoute = IndexRouteImport.update({
  id: '/',
  path: '/',
  getParentRoute: () => rootRouteImport
} as any)

const HomeRoute = HomeRouteImport.update({
  id: '/home',
  path: '/home',
  getParentRoute: () => rootRouteImport
} as any)

export interface FileRoutesByFullPath {
  '/': typeof IndexRoute
  '/home': typeof HomeRoute
  '/app': typeof AppRouteWithChildren
  '/app/agents': typeof AppAgentsRoute
}

export interface FileRoutesByTo {
  '/': typeof IndexRoute
  '/home': typeof HomeRoute
  '/app': typeof AppRouteWithChildren
  '/app/agents': typeof AppAgentsRoute
}

export interface FileRoutesById {
  __root__: typeof rootRouteImport
  '/': typeof IndexRoute
  '/home': typeof HomeRoute
  '/app': typeof AppRouteWithChildren
  '/app/agents': typeof AppAgentsRoute
}

export interface FileRouteTypes {
  fileRoutesByFullPath: FileRoutesByFullPath
  fullPaths: '/' | '/home' | '/app' | '/app/agents'
  fileRoutesByTo: FileRoutesByTo
  to: '/' | '/home' | '/app' | '/app/agents'
  id: '__root__' | '/' | '/home' | '/app' | '/app/agents'
  fileRoutesById: FileRoutesById
}

export interface RootRouteChildren {
  IndexRoute: typeof IndexRoute
  HomeRoute: typeof HomeRoute
  AppRoute: typeof AppRouteWithChildren
}

declare module '@tanstack/react-router' {
  interface FileRoutesByPath {
    '/': {
      id: '/'
      path: '/'
      fullPath: '/'
      preLoaderRoute: typeof IndexRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/home': {
      id: '/home'
      path: '/home'
      fullPath: '/home'
      preLoaderRoute: typeof HomeRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/app': {
      id: '/app'
      path: '/app'
      fullPath: '/app'
      preLoaderRoute: typeof AppRouteImport
      parentRoute: typeof rootRouteImport
    }
    '/app/agents': {
      id: '/app/agents'
      path: '/agents'
      fullPath: '/app/agents'
      preLoaderRoute: typeof AppAgentsRouteImport
      parentRoute: typeof AppRoute
    }
  }
}

interface AppRouteChildren {
  AppAgentsRoute: typeof AppAgentsRoute
}

const AppRouteChildren: AppRouteChildren = {
  AppAgentsRoute: AppAgentsRoute
}

const AppRouteWithChildren = AppRoute._addFileChildren(AppRouteChildren)

const rootRouteChildren: RootRouteChildren = {
  IndexRoute: IndexRoute,
  HomeRoute: HomeRoute,
  AppRoute: AppRouteWithChildren
}

export const routeTree = rootRouteImport._addFileChildren(rootRouteChildren)._addFileTypes<FileRouteTypes>()
