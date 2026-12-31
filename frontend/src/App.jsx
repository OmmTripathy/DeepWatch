import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import Layout from './layout/Layout'
import Dashboard from './dashboard/Dashboard'
import MapExplorer from './map/MapExplorer'
import CableExplorer from './cables/CableExplorer'
import MLInsights from './ml_insights/MLInsights'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="map" element={<MapExplorer />} />
          <Route path="cables" element={<CableExplorer />} />
          <Route path="ml" element={<MLInsights />} />
          <Route
            path="*"
            element={
              <div className="py-12">
                <h1 className="text-2xl font-medium text-ink">Page not found</h1>
                <Link className="mt-3 inline-flex h-9 items-center text-sm font-medium text-signal hover:underline" to="/">
                  Return to overview
                </Link>
              </div>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
