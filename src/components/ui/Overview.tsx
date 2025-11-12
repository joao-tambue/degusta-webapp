"use client";

import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { useDailySales } from "@/hooks/use-daily-sales";

interface CustomBarProps {
  x: number;
  y: number;
  width: number;
  height: number;
  payload?: {
    highlighted?: boolean;
    [key: string]: unknown;
  };
}

const CustomBar = (props: unknown) => {
  const { x, y, width, height, payload = {} } = props as CustomBarProps;
  const isHighlighted = !!payload.highlighted;

  return (
    <rect
      x={x}
      y={y}
      width={width}
      height={height}
      rx={4}
      ry={4}
      fill={isHighlighted ? "#f43f5e" : "#f97316"}
    />
  );
};

export default function SalesOverview() {
  const { data, loading } = useDailySales();

  // Transformar os dados da API no formato esperado pelo gráfico
  const chartData = React.useMemo(() => {
    if (!data.length) return [];
    return data.map((item, index) => ({
      day: new Date(item.day).getDate().toString().padStart(2, "0"), // pega apenas o dia do mês
      sales: item.total,
      highlighted: index === data.length - 1, // destaca o último dia
    }));
  }, [data]);

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm w-full text-center text-gray-400">
        Carregando gráfico...
      </div>
    );
  }

  if (!chartData.length) {
    return (
      <div className="bg-white p-6 rounded-xl shadow-sm w-full text-center text-gray-400">
        Nenhum dado disponível.
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm w-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-gray-700 font-semibold text-lg">Overview de vendas</h2>
        <a href="#" className="text-sm text-gray-400 hover:text-blue-500">
          Advanced Report →
        </a>
      </div>

      <div className="h-82">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="day" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="sales" shape={CustomBar} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}