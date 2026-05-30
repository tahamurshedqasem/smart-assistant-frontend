export default function ReportsPage() {
  const reports = [
    {
      id: 1,
      name: "Monthly User Report",
      date: "March 2024",
      type: "PDF",
      size: "2.4 MB",
    },
    {
      id: 2,
      name: "Booking Statistics",
      date: "March 2024",
      type: "Excel",
      size: "1.8 MB",
    },
    {
      id: 3,
      name: "Revenue Report",
      date: "Q1 2024",
      type: "PDF",
      size: "3.1 MB",
    },
    {
      id: 4,
      name: "Service Usage Analytics",
      date: "March 2024",
      type: "Excel",
      size: "2.2 MB",
    },
    {
      id: 5,
      name: "User Feedback Summary",
      date: "March 2024",
      type: "PDF",
      size: "1.5 MB",
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Reports</h1>

      {/* Generate Report Card */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-bold mb-4">Generate New Report</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <select className="p-2 border rounded-lg">
            <option>Select Report Type</option>
            <option>Users Report</option>
            <option>Bookings Report</option>
            <option>Revenue Report</option>
            <option>Services Report</option>
          </select>
          <select className="p-2 border rounded-lg">
            <option>Select Period</option>
            <option>Today</option>
            <option>This Week</option>
            <option>This Month</option>
            <option>This Quarter</option>
            <option>This Year</option>
          </select>
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Generate Report
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Total Users</p>
          <p className="text-2xl font-bold">1,234</p>
          <p className="text-xs text-green-600">↑ 12% from last month</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Total Bookings</p>
          <p className="text-2xl font-bold">892</p>
          <p className="text-xs text-green-600">↑ 23% from last month</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow">
          <p className="text-sm text-gray-500">Revenue</p>
          <p className="text-2xl font-bold">$45,678</p>
          <p className="text-xs text-green-600">↑ 18% from last month</p>
        </div>
      </div>

      {/* Reports List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left p-3">Report Name</th>
              <th className="text-left p-3">Date</th>
              <th className="text-left p-3">Type</th>
              <th className="text-left p-3">Size</th>
              <th className="text-left p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.id} className="border-t hover:bg-gray-50">
                <td className="p-3 font-medium">{report.name}</td>
                <td className="p-3">{report.date}</td>
                <td className="p-3">{report.type}</td>
                <td className="p-3">{report.size}</td>
                <td className="p-3">
                  <button className="text-blue-600 hover:underline mr-3">
                    Download
                  </button>
                  <button className="text-gray-600 hover:underline">
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
