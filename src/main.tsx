import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { router } from './router/index.tsx'
import { RouterProvider } from 'react-router'
import { ErrorBoundary } from './ErrorBoundary.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
// createRoot(document.getElementById('root')!).render(
//   <StrictMode>
//     <ErrorBoundary>
//       <AuthProvider>
//         <RouterProvider router={router} />
//       </AuthProvider>
//     </ErrorBoundary>
//   </StrictMode>,
// )

const rootElement = document.getElementById('root');

if(!rootElement){
  throw new Error('Root element not found');
}
const root = createRoot(rootElement);
root.render(
  <StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </ErrorBoundary>
  </StrictMode>,
);  