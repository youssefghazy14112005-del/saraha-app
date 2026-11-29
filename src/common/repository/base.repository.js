export const createOne = ({ model, data }) => model.create(data);
export const findById = ({ model, id }) => model.findById(id);
export const findOne = ({ model, filter, projection }) => model.findOne(filter, projection);
export const findMany = ({ model, filter, projection, options = {} }) => model.find(filter, projection, options);
export const updateOne = ({ model, filter, data, options = {} }) => model.findOneAndUpdate(filter, data, { new: true, runValidators: true, ...options });
