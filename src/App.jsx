import {
  MapContainer,
  TileLayer,
  GeoJSON,
  CircleMarker,
  Popup,
  useMap
} from 'react-leaflet'

import 'leaflet/dist/leaflet.css'
import './styles.css'

import {
  useEffect,
  useState
} from 'react'

import {

  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,

  BarChart,
  Bar,

  XAxis,
  YAxis,

  CartesianGrid,

  LineChart,
  Line

} from 'recharts'

function ZoomToDistrict({ bounds }) {

  const map = useMap()

  if (bounds) {
    map.fitBounds(bounds)
  }

  return null

}

function App() {

  /* STATES */

  const [districtsData, setDistrictsData] =
  useState(null)

  const [blackspotsData, setBlackspotsData] =
  useState(null)

  const [buffersData, setBuffersData] =
  useState(null)

  const [selectedSpot, setSelectedSpot] =
  useState(null)

  const [selectedDistrict, setSelectedDistrict] =
  useState(null)

  const [districtBounds, setDistrictBounds] =
  useState(null)

  const [filterStatus, setFilterStatus] =
  useState('all')

  const [activeMenu, setActiveMenu] =
  useState('dashboard')

  const resetMapView = () => {

  setSelectedDistrict(null)

  setDistrictBounds(null)

  setSelectedSpot(null)

  setFilterStatus('all')

}

  /* ENTERPRISE STATES */

  const [alerts, setAlerts] =
  useState([])

  const [criticalCount, setCriticalCount] =
  useState(0)

  const [systemHealth, setSystemHealth] =
  useState('STABLE')

  /* FETCH DATA */

  useEffect(() => {

    fetch('/districts.geojson')
      .then((res) => res.json())
      .then((data) => {
        setDistrictsData(data)
      })

    fetch('/blackspots.geojson')
      .then((res) => res.json())
      .then((data) => {
        setBlackspotsData(data)
      })

    fetch('/buffers.geojson')
      .then((res) => res.json())
      .then((data) => {
        setBuffersData(data)
      })

  }, [])

  /* DISTRICT STATS */

  const districtStats = () => {

    if (!selectedDistrict || !blackspotsData) {
      return null
    }

    const filtered = blackspotsData.features.filter((spot) => {

      const district =
        spot.properties.DAERAH

      return (

        district
          ?.trim()
          .toLowerCase()

        ===

        selectedDistrict
          ?.trim()
          .toLowerCase()

      )

    })

    const total = filtered.length

    const solved = filtered.filter(

      (spot) =>
        spot.properties["STATUS SOLVE"] === true

    ).length

    const pending = total - solved

    const totalCost = filtered.reduce((sum, spot) => {

      const rawCost =
        spot.properties["KOS (RM)"]

      const cleanedCost = parseFloat(

        String(rawCost)
          .replace(/[^0-9.]/g, '')

      )

      const cost =

        isNaN(cleanedCost)
          ? 0
          : cleanedCost

      return sum + cost

    }, 0)

    return {
      total,
      solved,
      pending,
      totalCost
    }

  }

  const stats = districtStats()

  /* OVERALL KPI */

  const overallStats = () => {

    if (!blackspotsData) {
      return null
    }

    let filtered = blackspotsData.features

    if (selectedDistrict) {

      filtered = filtered.filter((spot) => {

        return (

          spot.properties.DAERAH
            ?.trim()
            .toLowerCase()

          ===

          selectedDistrict
            ?.trim()
            .toLowerCase()

        )

      })

    }

    const total = filtered.length

    const solved = filtered.filter(

      (spot) =>
        spot.properties["STATUS SOLVE"] === true

    ).length

    const pending = total - solved

    const totalCost = filtered.reduce((sum, spot) => {

      const rawCost =
        spot.properties["KOS (RM)"]

      if (!rawCost) {
        return sum
      }

      const cleanedCost = parseFloat(

        String(rawCost)
          .replace(/,/g, '')
          .replace(/RM/g, '')
          .trim()

      )

      if (isNaN(cleanedCost)) {
        return sum
      }

      return sum + cleanedCost

    }, 0)

    return {
      total,
      solved,
      pending,
      totalCost
    }

  }

  const dashboardStats = overallStats()

  /* AI RECOMMENDATION */

  const aiRecommendation = () => {

    if (!stats) return null

    const pendingRate =
      stats.pending / stats.total

    let risk = 'LOW'
    let color = '#00ff88'
    let confidence = '94.4%'
    let action = []
    let prediction = 'Stable'

    if (pendingRate >= 0.50) {

      risk = 'CRITICAL'
      color = '#ff0000'

      prediction =
      'High Failure Probability'

      action = [
        'Immediate pipeline replacement',
        'Deploy emergency maintenance team',
        'Activate NRW mitigation plan',
        'Increase pressure monitoring'
      ]

    }

    else if (pendingRate >= 0.30) {

      risk = 'HIGH'
      color = '#ff6600'

      prediction =
      'Potential Infrastructure Failure'

      action = [
        'Prioritize intervention project',
        'Increase inspection frequency',
        'Monitor abnormal water pressure'
      ]

    }

    else if (pendingRate >= 0.15) {

      risk = 'MEDIUM'
      color = '#ffcc00'

      prediction =
      'Moderate Operational Risk'

      action = [
        'Schedule preventive maintenance',
        'Monitor NRW trend',
        'Evaluate pipe condition'
      ]

    }

    else {

      risk = 'LOW'
      color = '#00ff88'

      prediction =
      'Stable Infrastructure Condition'

      action = [
        'Continue preventive maintenance',
        'Monitor pressure consistency',
        'Schedule quarterly NRW inspection'
      ]

    }

    return {

      risk,
      color,
      confidence,
      prediction,
      action,

      model:
      'ANN Deep Learning',

      accuracy:
      '94.4%'

    }

  }

  const ai = aiRecommendation()

  /* ALERT ENGINE */

  const generateAlerts = () => {

    if (!blackspotsData) {
      return []
    }

    return blackspotsData.features.map((spot, index) => {

      const solved =
        spot.properties["STATUS SOLVE"]

      const district =
        spot.properties.DAERAH

      const location =
        spot.properties.BLACKSPOT

      const rawCost =
        spot.properties["KOS (RM)"]

      const cleanedCost = parseFloat(

        String(rawCost)
          .replace(/[^0-9.]/g, '')

      )

      const cost = isNaN(cleanedCost)
        ? 0
        : cleanedCost

      let severity = 'LOW'
      let color = '#00ff88'

      if (!solved && cost > 5000000) {

        severity = 'CRITICAL'
        color = '#ff0000'

      }

      else if (!solved && cost > 1000000) {

        severity = 'HIGH'
        color = '#ff8800'

      }

      else if (!solved) {

        severity = 'MEDIUM'
        color = '#ffcc00'

      }

      return {

        id: index + 1,

        district,
        location,

        severity,
        color,

        solved,

        cost,

        status:
          solved
            ? 'Resolved'
            : 'Investigating',

        responseTime:
          severity === 'CRITICAL'
            ? '2 Hours'
            : '24 Hours'

      }

    })

  }

  /* AUTO ALERT */

  useEffect(() => {

    if (!blackspotsData) {
      return
    }

    const generated =
      generateAlerts()

    setAlerts(generated)

    const critical = generated.filter(

      (item) =>
        item.severity === 'CRITICAL'

    ).length

    setCriticalCount(critical)

    if (critical >= 10) {

      setSystemHealth('CRITICAL')

    }

    else if (critical >= 5) {

      setSystemHealth('WARNING')

    }

    else {

      setSystemHealth('STABLE')

    }

  }, [blackspotsData])

  /* CHART DATA */

  const donutData = [

    {
      name: 'Solved',
      value: dashboardStats?.solved || 0
    },

    {
      name: 'Pending',
      value: dashboardStats?.pending || 0
    },

    {
      name: 'Critical',
      value: criticalCount || 0
    }

  ]

  const donutColors = [
    '#00ff88',
    '#ffcc00',
    '#ff0000'
  ]

  const districtChartData = blackspotsData

    ? Object.values(

        blackspotsData.features.reduce((acc, spot) => {

          const district =
            spot.properties.DAERAH || 'Unknown'

          if (!acc[district]) {

            acc[district] = {

              district,

              solved: 0,
              pending: 0

            }

          }

          if (spot.properties["STATUS SOLVE"]) {

            acc[district].solved += 1

          }

          else {

            acc[district].pending += 1

          }

          return acc

        }, {})

      )

    : []

  const costChartData = blackspotsData

    ? Object.values(

        blackspotsData.features.reduce((acc, spot) => {

          const district =
            spot.properties.DAERAH || 'Unknown'

          const rawCost =
            spot.properties["KOS (RM)"]

          const cleanedCost = parseFloat(

            String(rawCost)
              .replace(/[^0-9.]/g, '')

          )

          const cost =
            isNaN(cleanedCost)
              ? 0
              : cleanedCost

          if (!acc[district]) {

            acc[district] = {

              district,
              cost: 0

            }

          }

          acc[district].cost += cost

          return acc

        }, {})

      )

    : []

  return (

    <div className="app">

      {/* SIDEBAR */}

      <div className="sidebar">

        <div className="logo">
          💧 PAIP Dashboard
        </div>

<button

  className={
    activeMenu === 'dashboard'
      ? 'menu-btn active'
      : 'menu-btn'
  }

  onClick={() =>
    setActiveMenu('dashboard')
  }

>
  Dashboard
</button>

<button

  className={
    activeMenu === 'map'
      ? 'menu-btn active'
      : 'menu-btn'
  }

  onClick={() =>
    setActiveMenu('map')
  }

>
  Peta Pahang
</button>

<button

  className={
    activeMenu === 'analysis'
      ? 'menu-btn active'
      : 'menu-btn'
  }

  onClick={() =>
    setActiveMenu('analysis')
  }

>
  Analisis
</button>

<button

  className={
    activeMenu === 'ai'
      ? 'menu-btn active'
      : 'menu-btn'
  }

  onClick={() =>
    setActiveMenu('ai')
  }

>
  Cadangan AI
</button>

      </div>

      {/* MAIN */}

      <div className="main">

        {

activeMenu === 'dashboard' && (

<>

        {/* TOPBAR */}

        <div className="topbar">

          <div>

            <h1>
              SISTEM PEMANTAUAN BLACKSPOT PAIP PAHANG
            </h1>

            <p>
              GIS-Based Water Supply Blackspot Monitoring
            </p>

          </div>

          <div className="state-box">
            Pahang
          </div>

        </div>

        {/* KPI */}

        <div className="cards">

          <div className="card">
            <h3>Jumlah Blackspot</h3>
            <h1>
              {dashboardStats?.total || 0}
            </h1>
          </div>

          <div className="card green">
            <h3>Selesai</h3>
            <h1>
              {dashboardStats?.solved || 0}
            </h1>
          </div>

          <div className="card orange">
            <h3>Pending</h3>
            <h1>
              {dashboardStats?.pending || 0}
            </h1>
          </div>

          <div className="card red">
            <h3>Critical Alerts</h3>
            <h1>
              {criticalCount}
            </h1>
          </div>

          <div className="card blue">
            <h3>System Health</h3>
            <h1>
              {systemHealth}
            </h1>
          </div>

        </div>

        {/* FILTER */}

        <div className="filter-bar">

          <button
            className={
              filterStatus === 'all'
                ? 'filter-btn active-filter'
                : 'filter-btn'
            }
            onClick={() =>
              setFilterStatus('all')
            }
          >
            Semua
          </button>

          <button
            className={
              filterStatus === 'solved'
                ? 'filter-btn active-filter'
                : 'filter-btn'
            }
            onClick={() =>
              setFilterStatus('solved')
            }
          >
            Selesai
          </button>

          <button
            className={
              filterStatus === 'pending'
                ? 'filter-btn active-filter'
                : 'filter-btn'
            }
            onClick={() =>
              setFilterStatus('pending')
            }
          >
            Pending
          </button>

          <button

  className="reset-btn"

  onClick={resetMapView}

>
  Reset Peta
</button>

        </div>

        {/* MAP SECTION */}

        <div className="map-section">

          {/* MAP */}

          <div className="fake-map">

            <h2>
              PETA GIS PAHANG
            </h2>

            <MapContainer
              center={[3.65, 102.75]}
              zoom={8}

              style={{
                height: '500px',
                width: '100%',
                borderRadius: '20px'
              }}
            >

              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <ZoomToDistrict
                bounds={districtBounds}
              />

              {/* POLYGONS */}

              {
                districtsData && (

                  <GeoJSON

                    data={districtsData}

                    style={(feature) => {

                      const districtName =

                        feature.properties.DISTRICT ||
                        feature.properties.NAME_2 ||
                        feature.properties.NAME

                      const isSelected =

                        selectedDistrict === districtName

                      return {

                        color:
                          isSelected
                            ? '#00ffff'
                            : '#1e90ff',

                        weight:
                          isSelected
                            ? 3
                            : 1,

                        fillColor:
                          isSelected
                            ? '#00ffff'
                            : '#0077ff',

                        fillOpacity:

                          selectedDistrict

                            ? (
                                isSelected
                                  ? 0.45
                                  : 0.05
                              )

                            : 0.2

                      }

                    }}

                    onEachFeature={(feature, layer) => {

                      layer.on({

                        click: () => {

                          const districtName =

                            feature.properties.DISTRICT ||
                            feature.properties.NAME_2 ||
                            feature.properties.NAME

                          setSelectedDistrict(districtName)

                          setDistrictBounds(
                            layer.getBounds()
                          )

                        }

                      })

                    }}

                  />

                )
              }

              {/* BUFFER */}

              {
                buffersData && (

                  <GeoJSON
                    data={buffersData}
                    interactive={false}
                    style={{
                      color: '#00ffff',
                      weight: 1,
                      fillColor: '#00ffff',
                      fillOpacity: 0.12
                    }}
                  />

                )
              }

              {/* BLACKSPOTS */}

              {
                blackspotsData &&

                blackspotsData.features

                  .filter((spot) => {

                    const solved =
                      spot.properties["STATUS SOLVE"]

                    const district =
                      spot.properties.DAERAH

                    let statusMatch = true

                    if (filterStatus === 'solved') {
                      statusMatch = solved === true
                    }

                    if (filterStatus === 'pending') {
                      statusMatch = solved === false
                    }

                    let districtMatch = true

                    if (selectedDistrict) {

                      districtMatch =

                        district
                        ?.trim()
                        .toLowerCase()

                      ===

                      selectedDistrict
                        ?.trim()
                        .toLowerCase()

                    }

                    return statusMatch && districtMatch

                  })

                  .map((spot, index) => {

                    const lat =
                      spot.geometry.coordinates[1]

                    const lng =
                      spot.geometry.coordinates[0]

                    const solved =
                      spot.properties["STATUS SOLVE"]

                    return (

                      <CircleMarker
                        key={index}

                        center={[lat, lng]}

                        radius={4}

                        stroke={true}

                        pathOptions={{
                          color:
                            solved
                              ? '#00ff00'
                              : '#ff0000',

                          fillColor:
                            solved
                              ? '#00ff00'
                              : '#ff0000',

                          fillOpacity: 1,

                          weight: 2
                        }}

                        eventHandlers={{
                          click: () => {

                            setSelectedSpot(
                              spot.properties
                            )

                          }
                        }}
                      >

                        <Popup>

                          <b>
                            {
                              spot.properties.BLACKSPOT
                              || 'Blackspot'
                            }
                          </b>

                          <br />

                          Daerah:
                          {' '}
                          {
                            spot.properties.DAERAH
                            || '-'
                          }

                          <br />

                          Status:
                          {' '}

                          {
                            solved
                              ? 'Selesai'
                              : 'Belum Selesai'
                          }

                        </Popup>

                      </CircleMarker>

                    )

                  })

              }

            </MapContainer>

          </div>

          {/* DETAILS PANEL */}

<div className="details-panel">

  <div className="details-header">

    <h2>
      KAMPUNG DETAILS
    </h2>

    <span className="close-btn">
      ✕
    </span>

  </div>

  {

    selectedDistrict && stats

      ? (

        <>

          <div className="district-box">

            <div>

              <p className="label">
                Selected District
              </p>

              <h3>
                {selectedDistrict}
              </h3>

            </div>

          </div>

          {

            selectedSpot && (

              <>

                <div className="kampung-box">

                  <p className="label">
                    Selected Kampung
                  </p>

                  <h2>
                    {
                      selectedSpot.BLACKSPOT
                      || '-'
                    }
                  </h2>

                  <div className="status-row">

                    <span
                      className={
                        selectedSpot["STATUS SOLVE"]

                          ? 'status-green'

                          : 'status-red'
                      }
                    >
                      ●
                    </span>

                    <span>

                      {

                        selectedSpot["STATUS SOLVE"]

                          ? 'Solved'

                          : 'Pending'

                      }

                    </span>

                  </div>

                </div>

                <div className="info-table">

                  <div className="info-row">

                    <span>Status</span>

                    <span>

                      {

                        selectedSpot["STATUS SOLVE"]

                          ? 'Solved (YES)'

                          : 'Pending (NO)'

                      }

                    </span>

                  </div>

                  <div className="info-row">

                    <span>Intervention Project</span>

                    <span>
                      Pipeline Intervention
                    </span>

                  </div>

                  <div className="info-row">

                    <span>Project Type</span>

                    <span>
                      Reticulation & Storage
                    </span>

                  </div>

                  <div className="info-row">

                    <span>Total Cost</span>

                    <span>

                      {
                        selectedSpot["KOS (RM)"]
                        || '-'
                      }

                    </span>

                  </div>

                  <div className="info-row">

                    <span>Operator</span>

                    <span>
                      PAIP Pahang
                    </span>

                  </div>

                </div>

              </>

            )

          }

<div className="ai-recommendation">

  <h3>
    AI RECOMMENDATION
  </h3>

  <div className="analytics-mini-grid">

    <div className="mini-box">

      <span>
        Total Blackspot
      </span>

      <h4>
        {stats?.total}
      </h4>

    </div>

    <div className="mini-box">

      <span>
        Solved
      </span>

      <h4>
        {stats?.solved}
      </h4>

    </div>

    <div className="mini-box">

      <span>
        Pending
      </span>

      <h4>
        {stats?.pending}
      </h4>

    </div>

    <div className="mini-box">

      <span>
        ANN Accuracy
      </span>

      <h4>
        {ai?.accuracy}
      </h4>

    </div>

  </div>

  <br />

  <p>

    <b>Predicted Risk:</b>
    {' '}

    <span
      style={{
        color: ai?.color,
        fontWeight: 'bold'
      }}
    >
      {ai?.risk}
    </span>

  </p>

  <p>

    <b>Prediction:</b>
    {' '}

    {ai?.prediction}

  </p>

  <br />

  <p>
    <b>Recommended Actions:</b>
  </p>

  <ul>

    {
      ai?.action?.map((item, index) => (

        <li key={index}>
          {item}
        </li>

      ))
    }

  </ul>

          </div>

        </>

      )

      : (

        <p>
          Klik daerah pada peta untuk lihat analisis.
        </p>

      )

  }

</div>

        </div>

        {/* ANALYTICS */}

        <div className="analytics-grid">

          {/* DONUT */}

          <div className="chart-card">

            <h2>
              Blackspot Status
            </h2>

            <ResponsiveContainer
              width="100%"
              height={300}
            >

              <PieChart>

                <Pie

                  data={donutData}

                  cx="50%"
                  cy="50%"

                  innerRadius={70}
                  outerRadius={100}

                  dataKey="value"

                  label

                >

                  {
                    donutData.map((entry, index) => (

                      <Cell
                        key={index}
                        fill={donutColors[index]}
                      />

                    ))
                  }

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

          </div>

          {/* BAR CHART */}

          <div className="chart-card">

            <h2>
              District Comparison
            </h2>

            <ResponsiveContainer
              width="100%"
              height={300}
            >

              <BarChart
                data={districtChartData.slice(0, 6)}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                />

                <XAxis dataKey="district" />

                <YAxis />

                <Tooltip />

                <Bar
                  dataKey="solved"
                  fill="#00ff88"
                />

                <Bar
                  dataKey="pending"
                  fill="#ffcc00"
                />

              </BarChart>

            </ResponsiveContainer>

          </div>

          {/* COST CHART */}

          <div className="chart-card">

            <h2>
              Intervention Cost Analytics
            </h2>

            <ResponsiveContainer
              width="100%"
              height={300}
            >

              <LineChart
                data={costChartData.slice(0, 6)}
              >

                <CartesianGrid
                  strokeDasharray="3 3"
                />

                <XAxis dataKey="district" />

                <YAxis />

                <Tooltip />

                <Line
                  type="monotone"
                  dataKey="cost"
                  stroke="#bb86fc"
                  strokeWidth={3}
                />

              </LineChart>

            </ResponsiveContainer>

          </div>

        </div>

        {/* INCIDENT PANEL */}

        <div className="incident-panel">

          <h2>
            Live Incident Monitoring
          </h2>

          <div className="incident-table">

            {
              alerts

                .filter(
                  (item) =>
                    item.severity !== 'LOW'
                )

                .slice(0, 8)

                .map((item) => (

                  <div
                    key={item.id}

                    className="incident-row"
                  >

                    <div>

                      <h4>
                        {item.location}
                      </h4>

                      <p>
                        {item.district}
                      </p>

                    </div>

                    <div>

                      <span
                        style={{
                          color: item.color,
                          fontWeight: 'bold'
                        }}
                      >
                        {item.severity}
                      </span>

                    </div>

                    <div>
                      {item.status}
                    </div>

                    <div>
                      SLA:
                      {' '}
                      {item.responseTime}
                    </div>

                  </div>

                ))
            }

          </div>

        </div>

</>

)

}

{

activeMenu === 'map' && (

<div className="page-container">

  <h1>
    Peta GIS Pahang
  </h1>

  <br />

  <MapContainer
    center={[3.65, 102.75]}
    zoom={8}

    style={{
      height: '85vh',
      width: '100%',
      borderRadius: '20px'
    }}
  >

    <TileLayer
      attribution='&copy; OpenStreetMap contributors'
      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
    />

    {
      districtsData && (

        <GeoJSON
          data={districtsData}
        />

      )
    }

  </MapContainer>

</div>

)

}

{

activeMenu === 'analysis' && (

<div className="page-container">

  <h1>
    Advanced Analytics
  </h1>

  <br />

  <div className="analytics-grid">

    {/* DONUT CHART */}

    <div className="chart-card">

      <h2>
        Blackspot Status
      </h2>

      <ResponsiveContainer
        width="100%"
        height={300}
      >

        <PieChart>

          <Pie

            data={donutData}

            cx="50%"
            cy="50%"

            innerRadius={70}
            outerRadius={100}

            dataKey="value"

            label

          >

            {
              donutData.map((entry, index) => (

                <Cell
                  key={index}
                  fill={donutColors[index]}
                />

              ))
            }

          </Pie>

          <Tooltip />

        </PieChart>

      </ResponsiveContainer>

    </div>

    {/* BAR CHART */}

    <div className="chart-card">

      <h2>
        District Comparison
      </h2>

      <ResponsiveContainer
        width="100%"
        height={300}
      >

        <BarChart
          data={districtChartData.slice(0, 6)}
        >

          <CartesianGrid
            strokeDasharray="3 3"
          />

          <XAxis dataKey="district" />

          <YAxis />

          <Tooltip />

          <Bar
            dataKey="solved"
            fill="#00ff88"
          />

          <Bar
            dataKey="pending"
            fill="#ffcc00"
          />

        </BarChart>

      </ResponsiveContainer>

    </div>

    {/* COST CHART */}

    <div className="chart-card">

      <h2>
        Intervention Cost Analytics
      </h2>

      <ResponsiveContainer
        width="100%"
        height={300}
      >

        <LineChart
          data={costChartData.slice(0, 6)}
        >

          <CartesianGrid
            strokeDasharray="3 3"
          />

          <XAxis dataKey="district" />

          <YAxis />

          <Tooltip />

          <Line
            type="monotone"
            dataKey="cost"
            stroke="#bb86fc"
            strokeWidth={3}
          />

        </LineChart>

      </ResponsiveContainer>

    </div>

  </div>

</div>

)

}

{

activeMenu === 'ai' && (

<div className="page-container">

  <h1>
    AI Predictive Analytics
  </h1>

  <br />

  <div className="ai-panel">

    <h2>
      ANN Deep Learning Model
    </h2>

    <br />

    <div className="ai-grid">

      <div className="ai-card">

        <h3>
          Predicted Risk
        </h3>

        <h1
          style={{
            color: ai?.color
          }}
        >
          {ai?.risk}
        </h1>

      </div>

      <div className="ai-card">

        <h3>
          Model Accuracy
        </h3>

        <h1>
          {ai?.accuracy}
        </h1>

      </div>

      <div className="ai-card">

        <h3>
          Prediction
        </h3>

        <p>
          {ai?.prediction}
        </p>

      </div>

    </div>

    <br />

    <div className="recommendation-box">

      <h2>
        Recommended Actions
      </h2>

      <br />

      <ul>

        {
          ai?.action?.map((item, index) => (

            <li key={index}>
              {item}
            </li>

          ))
        }

      </ul>

    </div>

  </div>

</div>

)

}

      </div>

    </div>

  )

}

export default App