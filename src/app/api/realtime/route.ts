import { eventBus } from '@/backend/lib/event-bus';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  // Set up headers for Server-Sent Events (SSE)
  const headers = new Headers({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    'Connection': 'keep-alive',
  });

  const stream = new ReadableStream({
    start(controller) {
      // Send an initial connected message
      controller.enqueue(`data: ${JSON.stringify({ type: 'CONNECTED', message: 'SSE connection established' })}\n\n`);

      // Define the listener
      const handleBroadcast = (data: any) => {
        try {
          controller.enqueue(`data: ${JSON.stringify(data)}\n\n`);
        } catch (err) {
          console.error('Error sending SSE message:', err);
        }
      };

      // Subscribe to the global event bus
      eventBus.on('broadcast', handleBroadcast);

      // Heartbeat to keep connection alive every 30 seconds
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(`data: ${JSON.stringify({ type: 'HEARTBEAT' })}\n\n`);
        } catch (e) {
          clearInterval(heartbeat);
        }
      }, 30000);

      // Cleanup when client disconnects
      req.signal.addEventListener('abort', () => {
        eventBus.removeListener('broadcast', handleBroadcast);
        clearInterval(heartbeat);
        controller.close();
      });
    }
  });

  return new Response(stream, { headers });
}
