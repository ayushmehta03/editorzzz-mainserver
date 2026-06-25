import { NextRequest, NextResponse } from 'next/server'

export function proxy(req: NextRequest) {
  const ua = req.headers.get('user-agent') || ''
  const isApp = ua.includes('EditorzzApp')
  const isAndroid = /android/i.test(ua)
  const path = req.nextUrl.pathname
  const publicPaths = ['/','/terms', '/policy', '/downloads', '/faq','/contests']
  const isPublicPath = publicPaths.includes(path)
  if (!isApp && isAndroid && !isPublicPath) {
    return NextResponse.redirect(new URL('/downloads', req.url))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next|fonts|favicon|editorzzz.apk).*)'],
}