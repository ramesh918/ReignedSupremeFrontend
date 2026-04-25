import { ComponentPropsWithoutRef } from "react"

type ButtonTypeProps = ComponentPropsWithoutRef<'button'> & {
    href? : never
}

type AnchorTypeProps =  ComponentPropsWithoutRef<'a'> & {
    href? : string
}

function isAchorProp (props: ButtonTypeProps | AnchorTypeProps) : props is AnchorTypeProps
{
    return 'href' in props
}

export default function Button (props: ButtonTypeProps | AnchorTypeProps){
  
    if(isAchorProp(props))
    {
        return <a className="button" {...props}></a>
    }
    return <button className="button" {...props}></button>

}