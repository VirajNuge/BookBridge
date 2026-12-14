"use client";

import React from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

// Register all necessary ChartJS modules
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface Props {
  data: { date: string; count: number }[];
}

const Chart = ({ data }: Props) => {
  if (!data || data.length === 0) {
    return <p style={{ padding: "1rem" }}>No data to display this month.</p>;
  }

  const chartData = {
    labels: data.map((entry) => entry.date),
    datasets: [
      {
        label: "Books Added",
        data: data.map((entry) => entry.count),
        borderColor: "#7C3AED",
        backgroundColor: "rgba(124, 58, 237, 0.1)",
        tension: 0.4,
        fill: true,
        pointRadius: 3,
        pointBackgroundColor: "#7C3AED",
        pointBorderColor: "#7C3AED",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: "Books Added Per Day (This Month)",
        padding: { top: 10, bottom: 10 },
      },
    },
    scales: {
      x: {
        title: {
          display: true,
          text: "Date",
        },
        ticks: {
          maxRotation: 90,
          minRotation: 45,
        },
      },
      y: {
        title: {
          display: true,
          text: "Books Added",
        },
        beginAtZero: true,
        ticks: {
          stepSize: 1,
        },
      },
    },
  };

  return (
    <div className="h-[250px] w-full max-w-[550px] bg-white p-[20px] rounded-[35px] mt-0 md:m-[30px] md:mt-0 flex justify-center items-center">
      <div className="w-full h-full">
        <Line data={chartData} options={options} />
      </div>
    </div>
  );
};

export default Chart;
