import { useEffect, useState } from "react";
import { mockDataRequest } from "./api/api";
import cls from "./App.module.css";
import { Input, Pagination, Table } from "antd";
import { useTableColumns } from "./hooks/useTableColumns";
import { AnimatePresence, motion } from "framer-motion";
import { useDebounce } from "./hooks/useDebounce";
import type { TableData } from "./types/types";

function App() {
  const [filteredData, setFilteredData] = useState<TableData[]>([]);
  const [pageSize, setPageSize] = useState(10);
  const [sortOrder, setSortOrder] = useState("asc");
  const [pageNumber, setPageNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const columns = useTableColumns();
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState("");

  const debouncedValue = useDebounce(search, 500);

  const toggleSort = async (field: string) => {
    setLoading(true);
    let nextOrder: "asc" | "desc" | "" = "asc";
    if (sortField === field) {
      if (sortOrder === "asc") nextOrder = "desc";
      else if (sortOrder === "desc") nextOrder = "";
      else nextOrder = "asc";
    }

    setSortOrder(nextOrder);
    setSortField(nextOrder ? field : "");

    try {
      const sorted = await mockDataRequest(debouncedValue, field, nextOrder);
      setFilteredData(sorted);
      setPageNumber(1);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const filterData = async () => {
      setLoading(true);
      const response = await mockDataRequest(
        debouncedValue,
        sortField,
        sortOrder,
      );
      setPageNumber(1);
      setFilteredData(response);
      setLoading(false);
    };

    filterData();
  }, [debouncedValue]);

  return (
    <div className={cls.wrapper}>
      <div>
        <h1>Table Data</h1>
        <Input
          className={cls.search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={"Enter search string"}
        />
      </div>
      <table className={cls.table}>
        <thead>
          <tr className={cls.table_header}>
            <th scope="col">User id </th>
            <th
              scope="col"
              className={cls.sortable_header}
              onClick={() => !loading && toggleSort("id")}
              aria-sort="ascending"
            >
              Id {sortField === "id" && sortOrder && `(${sortOrder})`}
            </th>
            <th
              className={cls.sortable_header}
              onClick={() => !loading && toggleSort("title")}
              scope="col"
            >
              Title {sortField === "title" && sortOrder && `(${sortOrder})`}
            </th>
            <th scope="col">Body</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr className={cls.loader}>
              <td colSpan={3}>Loading...</td>
            </tr>
          ) : (
            <AnimatePresence>
              {filteredData
                .slice(
                  (pageNumber - 1) * pageSize,
                  (pageNumber - 1) * pageSize + pageSize,
                )
                .map((item) => (
                  <motion.tr
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.15 }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                      damping: 30,
                    }}
                    whileHover={{ backgroundColor: "#d1d1d1" }}
                  >
                    <td>{item.userId}</td>
                    <td>{item.id}</td>
                    <td>{item.title}</td>
                    <td>{item.body}</td>
                  </motion.tr>
                ))}
            </AnimatePresence>
          )}
        </tbody>
      </table>
      <Pagination
        pageSize={pageSize}
        current={pageNumber}
        total={filteredData.length}
        onChange={(page, size) => {
          setPageNumber(page);
          setPageSize(size);
        }}
        hideOnSinglePage
      />

      {/* another easier way to create table with antDesign */}
      <Table
        rowKey="id"
        pagination={{ hideOnSinglePage: true }}
        rowHoverable
        loading={loading}
        dataSource={filteredData}
        columns={columns}
      />
    </div>
  );
}

export default App;
