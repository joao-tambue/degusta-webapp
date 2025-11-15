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

  const chartData = React.useMemo(() => {
    if (!data.length) return [];

    return data.map((item, index) => ({
      day: item.day,             
      total: item.total,         
      count: item.count,         
      highlighted: index === data.length - 1,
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
        <h2 className="text-gray-700 font-semibold text-lg">Visão Geral de vendas de vendas</h2>
        <span className="text-sm text-gray-500">Últimos 7 dias</span>
      </div>

      <div className="h-82">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="day"
              tickFormatter={(value) => {
                const date = new Date(value);
                const day = String(date.getDate()).padStart(2, "0");
                const month = String(date.getMonth() + 1).padStart(2, "0");
                return `${day}/${month}`;
              }}
            />

            <YAxis />
            <Tooltip />

            <Bar dataKey="total" shape={CustomBar} barSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}