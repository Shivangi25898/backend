class ApiError extends Error{
    constructor(statuscode,
        errors=[],
        stack="",
        message="Something went wrong"
 ){
    super(message),
    this.statuscode= statuscode,
    this.errors= errors,
    this.success=false

    if(stack){
        this.stack=stack
    } else{
        Error.captureStackTrace(this,this.constructor)
    }

 }
}


















// class ApiError extends Error{
//     constructor (
//         statuscode,
//         message= "Something went wrong",
//         errors=[],
//         stack=""

//     ){
//         super(message)
//         this.statusCode= statuscode
//         this.data=null
//         //this.message=message
//         this.success=false
//         this.errors=errors

//         if(stack){
//             this.stack= stack
//         }else{
// Error.captureStackTrace(this,this.constructor)
//         }
//     }
// }
export{ApiError}