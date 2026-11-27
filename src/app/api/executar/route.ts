export async function POST(request: Request) {
  const { compiler, code, input } = await request.json()

  const response = await fetch('https://api.onlinecompiler.io/api/run-code-sync/', {
    method: 'POST',
    headers: {
      'Authorization': process.env.ONLINECOMPILER_API_KEY!,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ compiler, code, input }),
  })

  const data = await response.json()
  return Response.json(data)
}