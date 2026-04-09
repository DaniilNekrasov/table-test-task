export const useTableColumns = () => {
  return [
    {
      title: "User ID",
      dataIndex: "userId",
      key: "userId",
      width: "10%",
    },
    {
      title: "Id",
      dataIndex: "id",
      key: "id",
      width: "10%",
      sorter: (a, b) => a.id - b.id,
    },
    {
      title: "Title",
      dataIndex: "title",
      key: "title",
      sorter: (a, b) => a.title.localeCompare(b.title),
      width: "30%",
    },
    {
      title: "Body",
      dataIndex: "body",
      key: "body",
      ellipsis: true,
    },
  ];
};
