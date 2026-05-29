import { StatusCodes } from "http-status-codes";

const STATUS = {
    OK: StatusCodes.OK, //200 -> Request Successful
    CREATED: StatusCodes.CREATED, // 201 -> Resource Created Successfully
    BAD_REQUEST: StatusCodes.BAD_REQUEST, // 400 -> Client Side Error
    UNAUTHORIZED: StatusCodes.UNAUTHORIZED, // 401 -> Authentication Required
    FORBIDDEN: StatusCodes.FORBIDDEN, // 403 -> Access Denied
    NOT_FOUND: StatusCodes.NOT_FOUND, // 404 -> Resource Not Found
    INTERNAL_SERVER_ERROR: StatusCodes.INTERNAL_SERVER_ERROR, // 500 -> Server Side Error
};

export default STATUS;