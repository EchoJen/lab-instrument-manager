import { items } from './items';

export default function (params?: any) {
  let result = [...items];
  if (params?.categoryId) {
    result = result.filter(i => i.categoryId === params.categoryId);
  }
  if (params?.keyword) {
    const kw = params.keyword.toLowerCase();
    result = result.filter(i =>
      i.name.toLowerCase().includes(kw) ||
      i.model.toLowerCase().includes(kw)
    );
  }
  return { code: 0, message: 'success', data: result };
}
