import { type NextRequest, NextResponse } from 'next/server'
import { isCrossSiteMutation } from '~/lib/security/cross-site-request'

/** Refuse les requêtes d'écriture venues d'un autre site, avant tout route handler `/api/*`. */
export function proxy(request: NextRequest) {
  if (isCrossSiteMutation(request.method, request.headers, [process.env.NEXT_PUBLIC_APP_URL])) {
    return NextResponse.json({ error: 'Requête refusée : origine non autorisée' }, { status: 403 })
  }

  return NextResponse.next()
}

export const config = {
  matcher: '/api/:path*',
}
