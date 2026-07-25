import Sidebar from '../components/Sidebar.jsx'
import Topbar from '../components/Topbar.jsx'
import StatsRow from '../components/StatsRow.jsx'
import OrchardHeatmap from '../components/OrchardHeatmap.jsx'
import TodaysInsights from '../components/TodaysInsights.jsx'
import DetectionsChart from '../components/DetectionsChart.jsx'
import AlertStream from '../components/AlertStream.jsx'
import SmartTrapStatus from '../components/SmartTrapStatus.jsx'
import SpeciesBreakdown from '../components/SpeciesBreakdown.jsx'
import FieldConditions from '../components/FieldConditions.jsx'
import SystemHealth from '../components/SystemHealth.jsx'

export default function Dashboard() {
  return (
    <div className="flex min-h-screen bg-base-950">
      <Sidebar />

      <div className="flex min-h-screen flex-1 flex-col">
        <Topbar />

        <main className="flex-1 space-y-4 p-6">
          <StatsRow />

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <OrchardHeatmap />
            </div>
            <TodaysInsights />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <DetectionsChart />
            </div>
            <AlertStream />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SmartTrapStatus />
            </div>
            <div className="flex flex-col gap-4">
              <SpeciesBreakdown />
              <FieldConditions />
            </div>
          </div>

          <SystemHealth />
        </main>
      </div>
    </div>
  )
}